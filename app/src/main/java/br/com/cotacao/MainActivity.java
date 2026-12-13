package br.com.cotacao;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;

public class MainActivity extends Activity {
    static final String SITE = "https://www.distribuidordealimentos.com/";
    static final int PICK = 7;
    WebView web;
    String script;
    String pendingText = null;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        script = readAsset("cotador.js");
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setTextZoom(100);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        web.addJavascriptInterface(new Ponte(), "App");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String host = r.getUrl().getHost();
                if (host != null && host.endsWith("distribuidordealimentos.com")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { }
                return true;
            }
            @Override
            public void onPageFinished(WebView v, String url) {
                CookieManager.getInstance().flush();
                if (url != null && url.contains("distribuidordealimentos.com")) v.evaluateJavascript(script, null);
            }
        });
        handle(getIntent());
        web.loadUrl(SITE);
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        handle(i);
        web.evaluateJavascript("window.__cotadorShared&&window.__cotadorShared()", null);
    }

    void handle(Intent i) {
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction())) return;
        String type = i.getType();
        if (type != null && type.startsWith("text/")) {
            pendingText = i.getStringExtra(Intent.EXTRA_TEXT);
        } else if (type != null && type.startsWith("image/")) {
            Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
            if (u != null) ocr(u);
        }
    }

    void ocr(Uri u) {
        try {
            InputImage img = InputImage.fromFilePath(this, u);
            TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(img)
                .addOnSuccessListener(this::enviaOcr)
                .addOnFailureListener(e -> js("window.__cotadorOCR&&window.__cotadorOCR(null)"));
            js("window.__cotadorOCRstart&&window.__cotadorOCRstart()");
        } catch (Exception e) {
            Toast.makeText(this, "Não consegui abrir a imagem", Toast.LENGTH_LONG).show();
        }
    }

    void enviaOcr(Text t) {
        try {
            JSONArray arr = new JSONArray();
            for (Text.TextBlock b : t.getTextBlocks())
                for (Text.Line l : b.getLines()) {
                    Rect r = l.getBoundingBox();
                    if (r == null) continue;
                    JSONObject o = new JSONObject();
                    o.put("t", l.getText());
                    o.put("x", r.left); o.put("y", r.centerY()); o.put("h", r.height()); o.put("r", r.right);
                    arr.put(o);
                }
            ocrJson = arr.toString();
            js("window.__cotadorOCR&&window.__cotadorOCR(App.ocrResult())");
        } catch (Exception e) { js("window.__cotadorOCR&&window.__cotadorOCR(null)"); }
    }
    String ocrJson = null;

    void js(String code) { runOnUiThread(() -> web.evaluateJavascript(code, null)); }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == PICK && res == RESULT_OK && data != null && data.getData() != null) ocr(data.getData());
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.__cotadorBack?window.__cotadorBack():false", v -> {
            if (!"true".equals(v)) { if (web.canGoBack()) web.goBack(); else finish(); }
        });
    }

    String readAsset(String n) {
        try (InputStream in = getAssets().open(n); BufferedReader br = new BufferedReader(new InputStreamReader(in, "UTF-8"))) {
            StringBuilder sb = new StringBuilder(); String l;
            while ((l = br.readLine()) != null) sb.append(l).append('\n');
            return sb.toString();
        } catch (Exception e) { return ""; }
    }

    class Ponte {
        @JavascriptInterface public void copy(String t) {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            cm.setPrimaryClip(ClipData.newPlainText("Cotação", t));
            runOnUiThread(() -> Toast.makeText(MainActivity.this, "Copiado!", Toast.LENGTH_SHORT).show());
        }
        @JavascriptInterface public String paste() {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            ClipData c = cm.getPrimaryClip();
            if (c == null || c.getItemCount() == 0) return "";
            CharSequence s = c.getItemAt(0).coerceToText(MainActivity.this);
            return s == null ? "" : s.toString();
        }
        @JavascriptInterface public void share(String t) {
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType("text/plain");
            i.putExtra(Intent.EXTRA_TEXT, t);
            i.setPackage("com.whatsapp");
            try { startActivity(i); }
            catch (Exception e) { i.setPackage(null); startActivity(Intent.createChooser(i, "Enviar cotação")); }
        }
        @JavascriptInterface public String shared() { String t = pendingText; pendingText = null; return t == null ? "" : t; }
        @JavascriptInterface public String ocrResult() { String t = ocrJson; ocrJson = null; return t == null ? "[]" : t; }
        @JavascriptInterface public void pickImage() {
            Intent i = new Intent(Intent.ACTION_GET_CONTENT);
            i.setType("image/*");
            startActivityForResult(Intent.createChooser(i, "Escolha o print da promoção"), PICK);
        }
        @JavascriptInterface public void awake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }
}
