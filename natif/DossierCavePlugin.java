package fr.strentz.oenoleptica;

import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.UriPermission;
import android.net.Uri;
import android.util.Base64;

import androidx.activity.result.ActivityResult;
import androidx.documentfile.provider.DocumentFile;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * Dossier local d'Œnoleptica (version Android).
 *
 * L'utilisateur choisit une fois un dossier (ex. Documents/Œnoleptica) avec le
 * sélecteur d'Android. L'autorisation est rendue permanente
 * (takePersistableUriPermission) : elle n'est plus jamais redemandée.
 * Les caves sont copiées dans le sous-dossier « db ».
 */
@CapacitorPlugin(name = "DossierCave")
public class DossierCavePlugin extends Plugin {

    private static final String PREFS = "oenoleptica";
    private static final String CLE_URI = "dossier";
    private static final String SOUS_DOSSIER = "db";
    private static final int DROITS = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private Uri uriDossier() {
        String u = prefs().getString(CLE_URI, null);
        return u == null ? null : Uri.parse(u);
    }

    /** L'autorisation permanente sur le dossier est-elle toujours valable ? */
    private boolean autorise(Uri uri) {
        for (UriPermission p : getContext().getContentResolver().getPersistedUriPermissions()) {
            if (p.getUri().equals(uri) && p.isReadPermission() && p.isWritePermission()) return true;
        }
        return false;
    }

    private DocumentFile racine() throws Exception {
        Uri uri = uriDossier();
        if (uri == null) throw new Exception("Aucun dossier local n'est choisi.");
        DocumentFile d = DocumentFile.fromTreeUri(getContext(), uri);
        if (d == null || !d.exists()) throw new Exception("Le dossier local est introuvable.");
        return d;
    }

    private DocumentFile dossierDb() throws Exception {
        DocumentFile r = racine();
        DocumentFile db = r.findFile(SOUS_DOSSIER);
        if (db == null) db = r.createDirectory(SOUS_DOSSIER);
        if (db == null || !db.isDirectory()) throw new Exception("Impossible de créer le dossier « db ».");
        return db;
    }

    private JSObject etatCourant() {
        JSObject r = new JSObject();
        Uri uri = uriDossier();
        if (uri == null) {
            r.put("etat", "aucun");
            return r;
        }
        boolean ok = autorise(uri);
        r.put("etat", ok ? "pret" : "a-autoriser");
        DocumentFile d = ok ? DocumentFile.fromTreeUri(getContext(), uri) : null;
        r.put("nom", d != null ? d.getName() : null);
        return r;
    }

    private static JSObject info(DocumentFile f, String nom) {
        JSObject o = new JSObject();
        o.put("nom", nom);
        o.put("taille", f.length());
        o.put("modifie", f.lastModified());
        return o;
    }

    @PluginMethod
    public void etat(PluginCall call) {
        call.resolve(etatCourant());
    }

    @PluginMethod
    public void choisir(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
        intent.addFlags(DROITS | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        startActivityForResult(call, intent, "dossierChoisi");
    }

    @ActivityCallback
    private void dossierChoisi(PluginCall call, ActivityResult resultat) {
        if (call == null) return;
        Intent data = resultat.getData();
        Uri uri = data == null ? null : data.getData();
        if (uri == null) {
            call.reject("Aucun dossier choisi.", "ANNULE");
            return;
        }
        try {
            ContentResolver cr = getContext().getContentResolver();
            Uri ancien = uriDossier();
            if (ancien != null && !ancien.equals(uri)) {
                try { cr.releasePersistableUriPermission(ancien, DROITS); } catch (Exception ignore) { }
            }
            cr.takePersistableUriPermission(uri, DROITS);
            prefs().edit().putString(CLE_URI, uri.toString()).apply();
            dossierDb();
            call.resolve(etatCourant());
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void oublier(PluginCall call) {
        Uri uri = uriDossier();
        if (uri != null) {
            try { getContext().getContentResolver().releasePersistableUriPermission(uri, DROITS); } catch (Exception ignore) { }
        }
        prefs().edit().remove(CLE_URI).apply();
        call.resolve();
    }

    @PluginMethod
    public void lister(PluginCall call) {
        try {
            JSArray liste = new JSArray();
            for (DocumentFile f : dossierDb().listFiles()) {
                String n = f.getName();
                if (f.isFile() && n != null && n.toLowerCase().endsWith(".db")) {
                    liste.put(info(f, n.substring(0, n.length() - 3)));
                }
            }
            JSObject r = new JSObject();
            r.put("fichiers", liste);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void info(PluginCall call) {
        String nom = call.getString("nom");
        try {
            DocumentFile f = dossierDb().findFile(nom + ".db");
            JSObject r = new JSObject();
            if (f != null && f.isFile()) r.put("fichier", info(f, nom));
            call.resolve(r);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void lire(PluginCall call) {
        String nom = call.getString("nom");
        try {
            DocumentFile f = dossierDb().findFile(nom + ".db");
            if (f == null) throw new Exception("Fichier introuvable : " + nom + ".db");
            ByteArrayOutputStream tampon = new ByteArrayOutputStream();
            try (InputStream in = getContext().getContentResolver().openInputStream(f.getUri())) {
                byte[] bloc = new byte[65536];
                int n;
                while ((n = in.read(bloc)) > 0) tampon.write(bloc, 0, n);
            }
            JSObject r = new JSObject();
            r.put("donnees", Base64.encodeToString(tampon.toByteArray(), Base64.NO_WRAP));
            call.resolve(r);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void ecrire(PluginCall call) {
        String nom = call.getString("nom");
        String donnees = call.getString("donnees");
        try {
            DocumentFile db = dossierDb();
            DocumentFile f = db.findFile(nom + ".db");
            if (f == null) f = db.createFile("application/octet-stream", nom + ".db");
            if (f == null) throw new Exception("Impossible de créer " + nom + ".db");
            byte[] octets = Base64.decode(donnees, Base64.DEFAULT);
            try (OutputStream out = getContext().getContentResolver().openOutputStream(f.getUri(), "wt")) {
                out.write(octets);
            }
            JSObject r = new JSObject();
            r.put("modifie", f.lastModified());
            call.resolve(r);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void supprimer(PluginCall call) {
        String nom = call.getString("nom");
        try {
            DocumentFile f = dossierDb().findFile(nom + ".db");
            if (f != null) f.delete();
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }
}
