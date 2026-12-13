package br.com.cotacao;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Rect;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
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
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import android.app.DownloadManager;
import android.database.Cursor;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.widget.EditText;
import android.app.AlertDialog;
import android.text.InputType;
import android.view.Gravity;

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
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        web.requestFocus();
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
            js("window.__cotadorOCRstart&&window.__cotadorOCRstart()");
            Bitmap bmp;
            try (InputStream in = getContentResolver().openInputStream(u)) { bmp = BitmapFactory.decodeStream(in); }
            if (bmp == null) throw new Exception("imagem vazia");
            ocrLines = new JSONArray();
            int w = bmp.getWidth(), h = bmp.getHeight();
            float scale = Math.max(1f, Math.min(3f, 2200f / w));
            int step = Math.max(200, Math.round(1400f / scale));
            int overlap = Math.round(step * 0.15f);
            ocrTile(bmp, 0, step, overlap, scale);
        } catch (Exception e) {
            js("window.__cotadorOCR&&window.__cotadorOCR(null)");
        }
    }

    JSONArray ocrLines;

    void ocrTile(Bitmap bmp, int top, int step, int overlap, float scale) {
        int w = bmp.getWidth(), h = bmp.getHeight();
        if (top >= h) { ocrJson = ocrLines.toString(); js("window.__cotadorOCR&&window.__cotadorOCR(App.ocrResult())"); return; }
        int y0 = Math.max(0, top - overlap), y1 = Math.min(h, top + step + overlap);
        Bitmap part = Bitmap.createBitmap(bmp, 0, y0, w, y1 - y0);
        Bitmap big = Bitmap.createScaledBitmap(part, Math.round(w * scale), Math.round((y1 - y0) * scale), true);
        TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(InputImage.fromBitmap(big, 0))
            .addOnSuccessListener(t -> {
                try {
                    for (Text.TextBlock b : t.getTextBlocks())
                        for (Text.Line l : b.getLines()) {
                            Rect r = l.getBoundingBox();
                            if (r == null) continue;
                            float cy = y0 + r.centerY() / scale;
                            if (cy < top || cy >= top + step) continue;
                            JSONObject o = new JSONObject();
                            o.put("t", l.getText());
                            o.put("x", Math.round(r.left / scale)); o.put("y", Math.round(cy)); o.put("h", Math.max(1, Math.round(r.height() / scale))); o.put("r", Math.round(r.right / scale));
                            ocrLines.put(o);
                        }
                } catch (Exception e) { }
                ocrTile(bmp, top + step, step, overlap, scale);
            })
            .addOnFailureListener(e -> ocrTile(bmp, top + step, step, overlap, scale));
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

    static final String APK = "https://github.com/ncvcabofrio-arch/cotacao-app/releases/download/app/cotacao.apk";
    boolean baixando = false;

    void baixarAtualizacao() {
        if (baixando) return;
        try {
            DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(APK));
            r.setMimeType("application/vnd.android.package-archive");
            r.setTitle("Cotação - versão nova");
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            r.setDestinationInExternalFilesDir(this, Environment.DIRECTORY_DOWNLOADS, "cotacao-" + System.currentTimeMillis() + ".apk");
            long id = dm.enqueue(r);
            baixando = true;
            acompanhar(dm, id);
        } catch (Exception e) {
            baixando = false;
            js("window.__cotadorUpd&&window.__cotadorUpd('erro')");
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(APK))); } catch (Exception x) { }
        }
    }

    void acompanhar(DownloadManager dm, long id) {
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            try (Cursor c = dm.query(new DownloadManager.Query().setFilterById(id))) {
                if (c == null || !c.moveToFirst()) { baixando = false; js("window.__cotadorUpd&&window.__cotadorUpd('erro')"); return; }
                int st = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
                long feito = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                long total = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
                if (st == DownloadManager.STATUS_SUCCESSFUL) {
                    baixando = false;
                    js("window.__cotadorUpd&&window.__cotadorUpd('pronto')");
                    Uri u = dm.getUriForDownloadedFile(id);
                    Intent i = new Intent(Intent.ACTION_VIEW);
                    i.setDataAndType(u, "application/vnd.android.package-archive");
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } else if (st == DownloadManager.STATUS_FAILED) {
                    baixando = false;
                    js("window.__cotadorUpd&&window.__cotadorUpd('erro')");
                } else {
                    int pct = total > 0 ? (int) (100 * feito / total) : 0;
                    js("window.__cotadorUpd&&window.__cotadorUpd('" + pct + "')");
                    acompanhar(dm, id);
                }
            } catch (Exception e) {
                baixando = false;
                js("window.__cotadorUpd&&window.__cotadorUpd('erro')");
            }
        }, 1000);
    }

    Bitmap baixarThumb(String u) {
        if (u == null || !u.startsWith("https://")) return null;
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
            c.setConnectTimeout(10000); c.setReadTimeout(15000);
            if (c.getResponseCode() != 200) return null;
            try (InputStream in = c.getInputStream()) { return BitmapFactory.decodeStream(in); }
        } catch (Exception e) { return null; }
    }

    /** Quebra o texto em até maxLinhas linhas que caibam na largura. */
    ArrayList<String> quebrar(String t, Paint p, float larg, int maxLinhas) {
        ArrayList<String> r = new ArrayList<>();
        String resto = t == null ? "" : t.trim();
        while (!resto.isEmpty() && r.size() < maxLinhas) {
            int n = p.breakText(resto, true, larg, null);
            if (n < resto.length()) { int sp = resto.lastIndexOf(' ', n); if (sp > 0) n = sp; }
            String linha = resto.substring(0, n).trim();
            resto = resto.substring(n).trim();
            if (r.size() == maxLinhas - 1 && !resto.isEmpty()) {
                while (linha.length() > 1 && p.measureText(linha + "…") > larg) linha = linha.substring(0, linha.length() - 1);
                linha = linha + "…"; resto = "";
            }
            r.add(linha);
        }
        return r;
    }

    Bitmap desenharCartao(JSONArray arr, int ini, int fim, String titulo) throws Exception {
        int W = 1280, pad = 40, topo = 16, linhaH = 260, foto = 220;
        int H = topo + (fim - ini) * linhaH + 20;
        Bitmap b = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        cv.drawColor(Color.WHITE);
        Paint nome = new Paint(Paint.ANTI_ALIAS_FLAG);
        nome.setColor(Color.parseColor("#111111")); nome.setTextSize(46); nome.setTypeface(Typeface.DEFAULT_BOLD);
        Paint sub = new Paint(Paint.ANTI_ALIAS_FLAG);
        sub.setColor(Color.parseColor("#666666")); sub.setTextSize(34);
        Paint preco = new Paint(Paint.ANTI_ALIAS_FLAG);
        preco.setColor(Color.parseColor("#111111")); preco.setTextSize(62); preco.setTypeface(Typeface.DEFAULT_BOLD); preco.setTextAlign(Paint.Align.RIGHT);
        Paint linha = new Paint(); linha.setColor(Color.parseColor("#E5E5E5")); linha.setStrokeWidth(2);
        Paint caixa = new Paint(Paint.ANTI_ALIAS_FLAG); caixa.setColor(Color.parseColor("#F2F2EE"));
        Paint semFoto = new Paint(Paint.ANTI_ALIAS_FLAG); semFoto.setColor(Color.parseColor("#999999")); semFoto.setTextSize(26); semFoto.setTextAlign(Paint.Align.CENTER);
        for (int i = ini; i < fim; i++) {
            JSONObject o = arr.getJSONObject(i);
            int y = topo + (i - ini) * linhaH;
            RectF fr = new RectF(pad, y + 20, pad + foto, y + 20 + foto);
            cv.drawRoundRect(fr, 18, 18, caixa);
            Bitmap th = baixarThumb(o.optString("g"));
            if (th == null) th = baixarThumb(o.optString("t"));
            if (th != null) {
                float esc = Math.min(foto / (float) th.getWidth(), foto / (float) th.getHeight());
                float w = th.getWidth() * esc, h = th.getHeight() * esc;
                float x0 = fr.left + (foto - w) / 2, y0 = fr.top + (foto - h) / 2;
                cv.drawBitmap(th, null, new RectF(x0, y0, x0 + w, y0 + h), new Paint(Paint.FILTER_BITMAP_FLAG));
            } else {
                cv.drawText("sem foto", fr.centerX(), fr.centerY() + 9, semFoto);
            }
            ArrayList<String> precos = new ArrayList<>();
            precos.add(o.optString("p"));
            JSONArray ex = o.optJSONArray("e");
            if (ex != null) for (int q = 0; q < ex.length() && q < 2; q++) precos.add(ex.optString(q));
            float tam = precos.size() > 1 ? 48 : 60;
            preco.setTextSize(tam);
            float largPreco = 0;
            for (String pz : precos) largPreco = Math.max(largPreco, preco.measureText(pz));
            float py = y + (precos.size() > 1 ? 80 : 100);
            for (String pz : precos) { cv.drawText(pz, W - pad, py, preco); py += tam + 14; }
            float tx = pad + foto + 30, larg = W - pad - largPreco - 30 - tx;
            ArrayList<String> ln = quebrar(o.optString("n"), nome, larg, 2);
            float ty = y + 78;
            for (String l : ln) { cv.drawText(l, tx, ty, nome); ty += 56; }
            for (String l : quebrar(o.optString("x"), sub, W - pad - tx, 2)) { cv.drawText(l, tx, ty + 4, sub); ty += 44; }
            if (i < fim - 1) cv.drawLine(pad, y + linhaH, W - pad, y + linhaH, linha);
        }
        return b;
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
        @JavascriptInterface public void prompt(String title, String value, String nid, boolean multi, boolean numeric) {
            runOnUiThread(() -> {
                EditText et = new EditText(MainActivity.this);
                et.setText(value == null ? "" : value);
                if (multi) {
                    et.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
                    et.setMinLines(8); et.setMaxLines(16); et.setGravity(Gravity.TOP | Gravity.START);
                } else if (numeric) {
                    et.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL);
                    et.setKeyListener(android.text.method.DigitsKeyListener.getInstance("0123456789,."));
                } else {
                    et.setInputType(InputType.TYPE_CLASS_TEXT);
                }
                et.setSelection(et.getText().length());
                AlertDialog d = new AlertDialog.Builder(MainActivity.this)
                    .setTitle(title)
                    .setView(et)
                    .setPositiveButton("OK", (dlg, w) -> js("window.__nativeSet&&window.__nativeSet(" + JSONObject.quote(nid) + "," + JSONObject.quote(et.getText().toString()) + ")"))
                    .setNegativeButton("Cancelar", null)
                    .create();
                d.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_VISIBLE);
                d.show();
                et.requestFocus();
            });
        }
        @JavascriptInterface public int versionCode() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 0; }
        }
        @JavascriptInterface public void openUrl(String u) {
            if (u == null || !u.startsWith("https://github.com/ncvcabofrio-arch/cotacao-app/")) return;
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception e) { }
        }
        @JavascriptInterface public String versionName() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public void updateApp() { runOnUiThread(() -> baixarAtualizacao()); }
        @JavascriptInterface public void sharePhotos(String json) {
            new Thread(() -> {
                try {
                    JSONArray arr = new JSONArray(json);
                    File dir = new File(getCacheDir(), "fotos");
                    dir.mkdirs();
                    File[] velhas = dir.listFiles();
                    if (velhas != null) for (File f : velhas) f.delete();
                    ArrayList<Uri> uris = new ArrayList<>();
                    String cookie = CookieManager.getInstance().getCookie(SITE);
                    for (int i = 0; i < arr.length() && i < 10; i++) {
                        JSONObject o = arr.getJSONObject(i);
                        String nomeBase = o.optString("c", String.valueOf(i)).replaceAll("[^0-9A-Za-z]", "");
                        js("window.__cotadorFotos&&window.__cotadorFotos('Baixando foto " + (i + 1) + " de " + Math.min(arr.length(), 10) + "…')");
                        for (String u : new String[]{o.optString("u"), o.optString("t")}) {
                            if (u == null || !u.startsWith("https://")) continue;
                            try {
                                HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
                                c.setConnectTimeout(15000); c.setReadTimeout(20000);
                                if (cookie != null && u.contains("distribuidordealimentos.com")) c.setRequestProperty("Cookie", cookie);
                                if (c.getResponseCode() != 200) continue;
                                String ext = u.toLowerCase().contains(".png") ? ".png" : u.toLowerCase().contains(".webp") ? ".webp" : ".jpg";
                                File f = new File(dir, (nomeBase.isEmpty() ? "f" + i : nomeBase) + ext);
                                try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(f)) {
                                    byte[] buf = new byte[16384]; int n;
                                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                                }
                                if (f.length() > 500) { uris.add(Uri.parse("content://br.com.cotacao.fotos/" + f.getName())); break; }
                            } catch (Exception e) { }
                        }
                    }
                    if (uris.isEmpty()) { js("window.__cotadorFotos&&window.__cotadorFotos('erro')"); return; }
                    runOnUiThread(() -> {
                        Intent i = new Intent(Intent.ACTION_SEND_MULTIPLE);
                        i.setType("image/*");
                        i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris);
                        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        i.setPackage("com.whatsapp");
                        try { startActivity(i); }
                        catch (Exception e) { i.setPackage(null); startActivity(Intent.createChooser(i, "Enviar fotos")); }
                        js("window.__cotadorFotos&&window.__cotadorFotos('ok')");
                    });
                } catch (Exception e) { js("window.__cotadorFotos&&window.__cotadorFotos('erro')"); }
            }).start();
        }
        @JavascriptInterface public void shareCard(String json, String titulo) {
            new Thread(() -> {
                try {
                    JSONArray arr = new JSONArray(json);
                    File dir = new File(getCacheDir(), "fotos");
                    dir.mkdirs();
                    File[] velhas = dir.listFiles();
                    if (velhas != null) for (File f : velhas) f.delete();
                    ArrayList<Uri> uris = new ArrayList<>();
                    int porImg = 6, total = arr.length(), nImgs = (total + porImg - 1) / porImg;
                    for (int k = 0; k < nImgs; k++) {
                        js("window.__cotadorFotos&&window.__cotadorFotos('Montando imagem " + (k + 1) + " de " + nImgs + "…')");
                        int ini = k * porImg, fim = Math.min(total, ini + porImg);
                        Bitmap b = desenharCartao(arr, ini, fim, "");
                        File f = new File(dir, "cotacao" + (k + 1) + ".png");
                        try (OutputStream out = new FileOutputStream(f)) { b.compress(Bitmap.CompressFormat.PNG, 100, out); }
                        uris.add(Uri.parse("content://br.com.cotacao.fotos/" + f.getName()));
                    }
                    runOnUiThread(() -> {
                        Intent i;
                        if (uris.size() == 1) { i = new Intent(Intent.ACTION_SEND); i.putExtra(Intent.EXTRA_STREAM, uris.get(0)); }
                        else { i = new Intent(Intent.ACTION_SEND_MULTIPLE); i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris); }
                        i.setType("image/png");
                        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        i.setPackage("com.whatsapp");
                        try { startActivity(i); }
                        catch (Exception e) { i.setPackage(null); startActivity(Intent.createChooser(i, "Enviar cotação")); }
                        js("window.__cotadorFotos&&window.__cotadorFotos('ok')");
                    });
                } catch (Exception e) { js("window.__cotadorFotos&&window.__cotadorFotos('erro')"); }
            }).start();
        }
        @JavascriptInterface public void awake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }
}
