package id.my.schedule;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.widget.Toast;
import java.io.IOException;
import java.io.OutputStream;

public class MainActivity extends Activity {
    private static final int PICK = 1;
    private static final int CREATE = 2;
    private WebView web;
    private ValueCallback<Uri[]> picking;
    private byte[] pending;
    private boolean pendingShare;
    private boolean english;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(true);
        web.addJavascriptInterface(this, "Android");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (picking != null) picking.onReceiveValue(null);
                picking = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("image/*");
                try {
                    startActivityForResult(i, PICK);
                } catch (Exception e) {
                    picking = null;
                    return false;
                }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @JavascriptInterface
    public void save(final String b64, final boolean share) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                store(Base64.decode(b64, Base64.DEFAULT), share);
            }
        });
    }

    @JavascriptInterface
    public void setLang(String lang) {
        english = "en".equals(lang);
    }

    private String text(String en, String id) {
        return english ? en : id;
    }

    private void send(Uri uri) {
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("image/png");
        i.putExtra(Intent.EXTRA_STREAM, uri);
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        startActivity(Intent.createChooser(i, text("Share schedule", "Bagikan jadwal")));
    }

    private void store(byte[] data, boolean share) {
        String name = "jadwal-" + System.currentTimeMillis() + ".png";
        try {
            if (Build.VERSION.SDK_INT < 29) {
                pending = data;
                pendingShare = share;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("image/png");
                i.putExtra(Intent.EXTRA_TITLE, name);
                startActivityForResult(i, CREATE);
                return;
            }
            ContentValues v = new ContentValues();
            v.put("_display_name", name);
            v.put("mime_type", "image/png");
            v.put("relative_path", "Pictures/MySchedule");
            Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
            write(uri, data);
            if (share) {
                send(uri);
            } else {
                toast(text("Saved to Gallery (Pictures/MySchedule)", "Tersimpan di Galeri (Pictures/MySchedule)"));
            }
        } catch (Exception e) {
            toast(text("Could not save: ", "Gagal menyimpan: ") + e.getMessage());
        }
    }

    private void write(Uri uri, byte[] data) throws IOException {
        try (OutputStream out = getContentResolver().openOutputStream(uri)) {
            out.write(data);
        }
    }

    private void toast(String msg) {
        Toast.makeText(this, msg, Toast.LENGTH_LONG).show();
    }

    @Override
    protected void onActivityResult(int request, int result, Intent intent) {
        Uri uri = (result == RESULT_OK && intent != null) ? intent.getData() : null;
        if (request == PICK && picking != null) {
            picking.onReceiveValue(uri != null ? new Uri[] { uri } : null);
            picking = null;
        } else if (request == CREATE && uri != null && pending != null) {
            try {
                write(uri, pending);
                if (pendingShare) send(uri);
                else toast(text("Saved", "Tersimpan"));
            } catch (Exception e) {
                toast(text("Could not save: ", "Gagal menyimpan: ") + e.getMessage());
            }
            pending = null;
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.back&&window.back()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String r) {
                if (!"true".equals(r)) finish();
            }
        });
    }
}
