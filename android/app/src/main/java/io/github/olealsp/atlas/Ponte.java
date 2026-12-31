package io.github.olealsp.atlas;

import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.*;
import android.speech.RecognizerIntent;
import android.speech.tts.*;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.core.content.FileProvider;
import androidx.webkit.*;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

/** Conversa entre as páginas do ATLAS e o Android. Só aceita mensagens da página principal do endereço do ATLAS. Pedido: {n, op, ...}; resposta: {n, ok, ...} ou {ev, ...} */
final class Ponte implements WebViewCompat.WebMessageListener {
  private final MainActivity a; private JavaScriptReplyProxy volta, voltaAviso, voltaDitado; private int nAviso, nDitado; private TextToSpeech voz; private boolean pronta; private final List<JSONObject> espera = new ArrayList<>(); private final Map<Integer, Saida> saidas = new HashMap<>();
  private static final class Saida { File f; OutputStream o; String nome, tipo; }
  Ponte(MainActivity m) { a = m; File[] l = troca().listFiles(); if (l != null) for (File f : l) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete(); }
  private File troca() { File d = new File(a.getCacheDir(), "troca"); d.mkdirs(); return d; }
  static String ler(InputStream i) { try (InputStream x = i) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n; while ((n = x.read(b)) > 0) o.write(b, 0, n); return new String(o.toByteArray(), StandardCharsets.UTF_8); } catch (IOException e) { return ""; } }

  @Override public void onPostMessage(WebView w, WebMessageCompat m, Uri origem, boolean principal, JavaScriptReplyProxy r) {
    if (!principal) return; volta = r; JSONObject j; try { j = new JSONObject(String.valueOf(m.getData())); } catch (JSONException e) { return; }
    int n = j.optInt("n"); try { faz(j, n, r); } catch (Exception e) { responde(r, n, false, "erro", String.valueOf(e.getMessage())); }
  }
  private static void responde(JavaScriptReplyProxy r, int n, boolean ok, String k, Object v) { try { JSONObject o = new JSONObject().put("n", n).put("ok", ok); if (k != null) o.put(k, v); r.postMessage(o.toString()); } catch (Exception e) { /* a página já fechou */ } }
  private void evento(JSONObject o) { a.runOnUiThread(() -> { try { if (volta != null) volta.postMessage(o.toString()); } catch (Exception e) { /* a página já fechou */ } }); }

  private void faz(JSONObject j, int n, JavaScriptReplyProxy r) throws Exception {
    switch (j.optString("op")) {
      case "ola": responde(r, n, true, "v", BuildConfig.VERSION_CODE); break;
      /* arquivos: chegam em pedaços, viram um arquivo temporário e no fim vão para Downloads ou para o Compartilhar */
      case "arq": { Saida s = new Saida(); s.nome = new File(j.optString("nome", "atlas.json")).getName().replaceAll("[\\\\/:*?\"<>|]", "-"); s.tipo = j.optString("tipo", "application/octet-stream"); File d = new File(troca(), String.valueOf(System.nanoTime())); d.mkdirs(); s.f = new File(d, s.nome); s.o = new BufferedOutputStream(new FileOutputStream(s.f)); saidas.put(j.optInt("id"), s); responde(r, n, true, null, null); break; }
      case "parte": saidas.get(j.optInt("id")).o.write(Base64.decode(j.getString("b"), Base64.DEFAULT)); responde(r, n, true, null, null); break;
      case "guardar": { Saida s = fecha(j.optInt("id")); boolean ok = baixar(s); if (!ok) partilhar(Collections.singletonList(s), ""); responde(r, n, true, "onde", ok ? "Downloads" : ""); break; }
      case "partilhar": { List<Saida> l = new ArrayList<>(); JSONArray q = j.optJSONArray("ids"); for (int i = 0; q != null && i < q.length(); i++) l.add(fecha(q.optInt(i))); partilhar(l, j.optString("texto")); responde(r, n, true, null, null); break; }
      case "copiar": a.getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("ATLAS", j.optString("texto"))); responde(r, n, true, null, null); break;
      case "acesa": if (j.optBoolean("on")) a.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else a.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); responde(r, n, true, null, null); break;
      case "ditado": ditar(j, n, r); break;
      case "falar": falar(j); responde(r, n, true, null, null); break;
      case "calar": espera.clear(); if (voz != null) voz.stop(); responde(r, n, true, null, null); break;
      /* avisos: o mesmo formato que o site já mandava para o servidor */
      case "avisos-pode": if (Build.VERSION.SDK_INT >= 33 && !Avisos.pode(a)) { nAviso = n; voltaAviso = r; a.requestPermissions(new String[] { android.Manifest.permission.POST_NOTIFICATIONS }, MainActivity.PERM_AVISO); } else responde(r, n, Avisos.pode(a), null, null); break;
      case "avisos-abrir": a.startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, a.getPackageName())); responde(r, n, true, null, null); break;
      case "ligar": Guarda.p(a).edit().putBoolean("avisos_on", true).apply(); Avisos.agendar(a); responde(r, n, true, null, null); break;
      case "desligar": Guarda.p(a).edit().putBoolean("avisos_on", false).apply(); Avisos.agendar(a); responde(r, n, true, null, null); break;
      case "config": Guarda.por(a, "avisos", new JSONObject().put("avisos", j.getJSONArray("avisos")).toString()); Avisos.agendar(a); responde(r, n, true, null, null); break;
      case "feito": Guarda.por(a, "feitos", new JSONObject().put("d", j.optString("d")).put("feitos", j.getJSONArray("feitos")).toString()); responde(r, n, true, null, null); break;
      case "teste": Avisos.mostrar(a, "teste", "ATLAS", "Os avisos estão funcionando neste celular.", Site.BASE + Site.HUB); responde(r, n, true, null, null); break;
      case "crono": Avisos.crono(a, j.optJSONObject("c")); responde(r, n, true, null, null); break;
      /* widget: as duas figuras transparentes e a curva da bateria das próximas horas */
      case "widget": for (String f : new String[] { "atlas-claro", "atlas-escuro", "sombra-claro", "sombra-escuro" }) figura(j.optString(f), f + ".png"); if (j.optJSONObject("curva") != null) Guarda.por(a, "curva", j.getJSONObject("curva").toString()); Widget.todos(a); responde(r, n, true, null, null); break;
      /* a mudança de aparelho começa no Chrome, onde os dados estão */
      case "chrome": a.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(Site.BASE + Site.HUB + "mudanca.html#levar")).setPackage("com.android.chrome").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); responde(r, n, true, null, null); break;
      case "widget-por": { android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(a); responde(r, n, m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new ComponentName(a, Widget.class), null, null), null, null); break; }
      default: responde(r, n, false, "erro", "pedido desconhecido");
    }
  }
  private void figura(String d, String nome) throws IOException {
    int i = d.indexOf("base64,"); if (i < 0 || d.length() > 4000000) return; byte[] b = Base64.decode(d.substring(i + 7), Base64.DEFAULT); if (android.graphics.BitmapFactory.decodeByteArray(b, 0, b.length) == null) return;
    File t = new File(a.getFilesDir(), nome + ".novo"); try (FileOutputStream o = new FileOutputStream(t)) { o.write(b); } t.renameTo(new File(a.getFilesDir(), nome));
  }
  private Saida fecha(int id) throws IOException { Saida s = saidas.remove(id); if (s == null) throw new IOException("arquivo não encontrado"); s.o.close(); return s; }
  private boolean baixar(Saida s) {
    if (Build.VERSION.SDK_INT < 29) return false; ContentResolver c = a.getContentResolver(); ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.DISPLAY_NAME, s.nome); v.put(MediaStore.MediaColumns.MIME_TYPE, s.tipo); v.put(MediaStore.MediaColumns.IS_PENDING, 1);
    Uri u = c.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v); if (u == null) return false;
    try (OutputStream o = c.openOutputStream(u); InputStream i = new FileInputStream(s.f)) { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); } catch (Exception e) { c.delete(u, null, null); return false; }
    v.clear(); v.put(MediaStore.MediaColumns.IS_PENDING, 0); c.update(u, v, null, null); s.f.delete(); return true;
  }
  private void partilhar(List<Saida> l, String texto) {
    ArrayList<Uri> u = new ArrayList<>(); for (Saida s : l) u.add(FileProvider.getUriForFile(a, a.getPackageName() + ".arquivos", s.f));
    Intent i = new Intent(u.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND).setType(l.isEmpty() ? "text/plain" : l.get(0).tipo).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); if (!texto.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, texto);
    if (u.size() > 1) i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, u); else if (u.size() == 1) i.putExtra(Intent.EXTRA_STREAM, u.get(0));
    if (!u.isEmpty()) { ClipData c = ClipData.newRawUri("", u.get(0)); for (int k = 1; k < u.size(); k++) c.addItem(new ClipData.Item(u.get(k))); i.setClipData(c); } a.startActivity(Intent.createChooser(i, null));
  }
  void avisoLiberado(boolean ok) { if (voltaAviso != null) responde(voltaAviso, nAviso, ok, null, null); voltaAviso = null; }

  private void ditar(JSONObject j, int n, JavaScriptReplyProxy r) {
    nDitado = n; voltaDitado = r; Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, j.optString("lang", "pt-BR"));
    try { a.startActivityForResult(i, MainActivity.DITADO); } catch (ActivityNotFoundException e) { voltaDitado = null; responde(r, n, false, "erro", "Este celular não tem ditado por voz."); }
  }
  void ditado(String t) { if (voltaDitado != null) responde(voltaDitado, nDitado, t != null, "texto", t == null ? "" : t); voltaDitado = null; }

  /* voz (Inglês): o WebView não tem speechSynthesis; quem lê é o mesmo leitor do Android que o Chrome usa */
  private void falar(JSONObject j) {
    if (voz == null) voz = new TextToSpeech(a, s -> a.runOnUiThread(() -> { pronta = s == TextToSpeech.SUCCESS; List<JSONObject> l = new ArrayList<>(espera); espera.clear(); for (JSONObject x : l) if (pronta) diz(x); else fala(x.optInt("id"), "erro", 0, 0); }));
    if (pronta) diz(j); else espera.add(j);
  }
  private void diz(JSONObject j) {
    voz.setOnUtteranceProgressListener(new UtteranceProgressListener() {
      @Override public void onStart(String u) { fala(Integer.parseInt(u), "start", 0, 0); }
      @Override public void onDone(String u) { fala(Integer.parseInt(u), "end", 0, 0); }
      @Override public void onStop(String u, boolean i) { fala(Integer.parseInt(u), "end", 0, 0); }
      @Override public void onError(String u) { fala(Integer.parseInt(u), "erro", 0, 0); }
      @Override public void onRangeStart(String u, int de, int ate, int q) { fala(Integer.parseInt(u), "boundary", de, ate - de); }
    });
    voz.setLanguage(Locale.forLanguageTag(j.optString("lang", "en-US"))); voz.setSpeechRate((float) Math.max(.2, Math.min(3, j.optDouble("rate", 1)))); voz.setPitch((float) Math.max(.3, Math.min(2, j.optDouble("pitch", 1))));
    if (voz.speak(j.optString("texto"), TextToSpeech.QUEUE_ADD, null, String.valueOf(j.optInt("id"))) != TextToSpeech.SUCCESS) fala(j.optInt("id"), "erro", 0, 0);
  }
  private void fala(int id, String t, int de, int n) { try { evento(new JSONObject().put("ev", "voz").put("id", id).put("t", t).put("de", de).put("tam", n)); } catch (JSONException e) { /* nunca */ } }
  void fim() { if (voz != null) voz.shutdown(); }
}
