package io.github.olealsp.atlas;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.*;
import android.net.*;
import android.os.*;
import android.provider.MediaStore;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import androidx.core.content.FileProvider;
import androidx.webkit.*;
import java.io.*;
import java.util.*;

public class MainActivity extends Activity {
  static final int ARQUIVO = 1, DITADO = 2, PERM_MIC = 3, PERM_AVISO = 4;
  WebView web; Ponte ponte; private FrameLayout raiz; private View cheia; private WebChromeClient.CustomViewCallback fechaCheia;
  private ValueCallback<Uri[]> escolha; private Uri foto; private PermissionRequest mic; private boolean falhou;

  @Override protected void onCreate(Bundle s) {
    super.onCreate(s); Avisos.canais(this);
    raiz = new FrameLayout(this); raiz.setBackgroundColor(getColor(R.color.fundo)); setContentView(raiz);
    /* a tela para antes da barra do relógio, da barra de baixo e do teclado */
    raiz.setOnApplyWindowInsetsListener((v, i) -> {
      if (Build.VERSION.SDK_INT >= 30) { Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(b.left, b.top, b.right, b.bottom); return WindowInsets.CONSUMED; }
      v.setPadding(i.getSystemWindowInsetLeft(), i.getSystemWindowInsetTop(), i.getSystemWindowInsetRight(), i.getSystemWindowInsetBottom()); return i.consumeSystemWindowInsets();
    });
    if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::voltar);
    monta(); if (s == null || web.restoreState(s) == null) web.loadUrl(destino(getIntent()));
    Avisos.agendar(this);
  }

  private void monta() {
    web = new WebView(this); web.setBackgroundColor(getColor(R.color.fundo)); raiz.addView(web, 0, new FrameLayout.LayoutParams(-1, -1));
    WebSettings c = web.getSettings(); c.setJavaScriptEnabled(true); c.setDomStorageEnabled(true); c.setMediaPlaybackRequiresUserGesture(false); c.setTextZoom(100); c.setAllowFileAccess(false); c.setAllowContentAccess(false);
    c.setUserAgentString(c.getUserAgentString() + " AtlasApp/" + BuildConfig.VERSION_NAME);
    if (BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(true);
    ponte = new Ponte(this); Set<String> origem = Collections.singleton(Site.ORIGEM);
    if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) WebViewCompat.addWebMessageListener(web, "AtlasNativo", origem, ponte);
    if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) WebViewCompat.addDocumentStartJavaScript(web, Ponte.ler(getResources().openRawResource(R.raw.nativo)), origem);
    web.setWebViewClient(new Paginas()); web.setWebChromeClient(new Janela());
    web.setDownloadListener((u, a, d, m, t) -> { if (u.startsWith("http")) fora(Uri.parse(u)); });
  }
  private String destino(Intent i) { String u = i == null || i.getData() == null ? "" : i.getData().toString(); return Site.nosso(u) ? u : Site.BASE + Site.HUB; }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); if (i.getData() == null) return; String u = destino(i); if (!u.equals(web.getUrl())) web.loadUrl(u); }
  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
  @Override protected void onStart() { super.onStart(); falhou = false; }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onStop() { super.onStop(); Widget.todos(this); }
  @Override protected void onDestroy() { ponte.fim(); raiz.removeView(web); web.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() { voltar(); }
  /** voltar nunca fecha o que está em andamento: sai da tela cheia, volta a página ou só guarda o aplicativo */
  private void voltar() { if (cheia != null) sairCheia(); else if (web.canGoBack()) web.goBack(); else moveTaskToBack(true); }
  void fora(Uri u) { try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (ActivityNotFoundException e) { android.widget.Toast.makeText(this, "Nenhum aplicativo abre este link.", android.widget.Toast.LENGTH_SHORT).show(); } }
  private boolean semInternet() { ConnectivityManager m = getSystemService(ConnectivityManager.class); NetworkCapabilities n = m.getNetworkCapabilities(m.getActiveNetwork()); return falhou || n == null || !n.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET); }

  private class Paginas extends WebViewClient {
    @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) { String u = r.getUrl().toString(); if (!r.isForMainFrame() || Site.nosso(u) || u.startsWith("about:") || u.startsWith("blob:")) return false; fora(r.getUrl()); return true; }
    /* sem internet e sem a cópia guardada pelo próprio app (service worker), vale a que veio no aplicativo. Com internet, sempre o site */
    @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
      String c = r.getMethod().equals("GET") ? Site.caminho(r.getUrl().toString()) : null; if (c == null || !semInternet()) return null;
      try { String t = Site.tipo(c); return new WebResourceResponse(t, Site.texto(t) ? "utf-8" : null, getAssets().open("site/" + c)); } catch (IOException e) { return null; }
    }
    /* ligado a uma rede que não chega ao site (Wi-Fi sem internet): abre a cópia, em vez da página de erro. Ao voltar para o aplicativo, tenta o site de novo */
    @Override public void onReceivedError(WebView w, WebResourceRequest r, WebResourceError e) {
      if (!r.isForMainFrame() || falhou || !r.getMethod().equals("GET") || Site.caminho(r.getUrl().toString()) == null) return; falhou = true; w.post(() -> { if (w == web) w.loadUrl(r.getUrl().toString()); });
    }
    @Override public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) { String u = w.getUrl(); raiz.removeView(w); w.destroy(); monta(); web.loadUrl(Site.nosso(u) ? u : Site.BASE + Site.HUB); return true; }
  }

  private class Janela extends WebChromeClient {
    @Override public void onShowCustomView(View v, CustomViewCallback c) { if (cheia != null) { c.onCustomViewHidden(); return; } cheia = v; fechaCheia = c; raiz.addView(v, new FrameLayout.LayoutParams(-1, -1)); web.setVisibility(View.GONE); barras(false); }
    @Override public void onHideCustomView() { sairCheia(); }
    @Override public Bitmap getDefaultVideoPoster() { return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888); }
    @Override public void onPermissionRequest(PermissionRequest r) {
      if (!Site.ORIGEM.equals(Site.origem(r.getOrigin().toString())) || !Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) { r.deny(); return; }
      if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) r.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE }); else { mic = r; requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, PERM_MIC); }
    }
    @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
      if (escolha != null) escolha.onReceiveValue(null); escolha = cb; foto = null; Intent i = p.createIntent(); String tipos = String.join(",", p.getAcceptTypes());
      if (!tipos.contains("image")) { i.setType("*/*"); i.removeExtra(Intent.EXTRA_MIME_TYPES); } /* o .json exportado costuma vir sem tipo certo */
      if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
      Intent cam = null; if (tipos.contains("image")) try { File d = new File(getCacheDir(), "troca"); d.mkdirs(); foto = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".arquivos", File.createTempFile("foto", ".jpg", d)); cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, foto).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION); } catch (Exception e) { foto = null; }
      try { if (cam != null && p.isCaptureEnabled()) startActivityForResult(cam, ARQUIVO); else { Intent t = Intent.createChooser(i, "Escolher"); if (cam != null) t.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] { cam }); startActivityForResult(t, ARQUIVO); } }
      catch (ActivityNotFoundException e) { escolha = null; return false; }
      return true;
    }
  }
  private void sairCheia() { if (cheia == null) return; raiz.removeView(cheia); cheia = null; web.setVisibility(View.VISIBLE); barras(true); fechaCheia.onCustomViewHidden(); }
  private void barras(boolean on) {
    if (Build.VERSION.SDK_INT >= 30) { WindowInsetsController c = getWindow().getInsetsController(); if (c == null) return; if (on) c.show(WindowInsets.Type.systemBars()); else { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); } }
    else getWindow().getDecorView().setSystemUiVisibility(on ? 0 : View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
  }

  @Override protected void onActivityResult(int q, int r, Intent d) {
    super.onActivityResult(q, r, d);
    if (q == DITADO) { List<String> l = r == RESULT_OK && d != null ? d.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS) : null; ponte.ditado(l == null || l.isEmpty() ? null : l.get(0)); }
    if (q != ARQUIVO || escolha == null) return; Uri[] u = null;
    if (r == RESULT_OK) { if (d != null && d.getClipData() != null) { u = new Uri[d.getClipData().getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = d.getClipData().getItemAt(i).getUri(); } else if (d != null && d.getData() != null) u = new Uri[] { d.getData() }; else if (foto != null) u = new Uri[] { foto }; }
    escolha.onReceiveValue(u); escolha = null;
  }
  @Override public void onRequestPermissionsResult(int q, String[] p, int[] r) {
    boolean ok = r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED;
    if (q == PERM_MIC && mic != null) { if (ok) mic.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE }); else mic.deny(); mic = null; }
    if (q == PERM_AVISO) ponte.avisoLiberado(ok);
  }
}
