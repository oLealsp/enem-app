package io.github.olealsp.atlas;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.os.Build;
import org.json.*;
import java.io.InputStream;
import java.time.ZoneId;
import java.util.*;

/** Avisos do próprio aplicativo: sem Google, sem servidor e sem internet. Só chega o que ainda não foi feito. */
final class Avisos {
  static final String CANAL = "lembretes", CRONO = "cronometro"; static final int N_AVISO = 1, N_CRONO = 2;

  static void canais(Context c) {
    NotificationManager n = c.getSystemService(NotificationManager.class);
    NotificationChannel a = new NotificationChannel(CANAL, "Lembretes", NotificationManager.IMPORTANCE_HIGH); a.setDescription("Estudo, treino, comida e hábitos, só do que faltar.");
    NotificationChannel b = new NotificationChannel(CRONO, "Cronômetro do estudo", NotificationManager.IMPORTANCE_LOW); b.setDescription("O tempo correndo na tela bloqueada."); b.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
    n.createNotificationChannel(a); n.createNotificationChannel(b);
  }
  static boolean pode(Context c) { return c.getSystemService(NotificationManager.class).areNotificationsEnabled(); }

  /** refaz todos os alarmes: tira os que saíram e marca a próxima vez de cada um */
  static void agendar(Context c) {
    Set<String> velhos = new HashSet<>(Guarda.p(c).getStringSet("marcados", Collections.emptySet())), novos = new HashSet<>();
    for (JSONObject a : Guarda.avisos(c)) if (marcar(c, a, System.currentTimeMillis())) novos.add(a.optString("id"));
    velhos.removeAll(novos); AlarmManager m = c.getSystemService(AlarmManager.class); for (String id : velhos) m.cancel(alarme(c, id, false));
    Guarda.p(c).edit().putStringSet("marcados", novos).apply();
  }
  private static boolean marcar(Context c, JSONObject a, long depois) {
    long t = Regras.proximo(Math.max(0, Math.min(1439, a.optInt("m"))), Guarda.dias(a), depois, ZoneId.systemDefault()); if (t == 0) return false; na(c, t, alarme(c, a.optString("id"), false)); return true;
  }
  private static void na(Context c, long t, PendingIntent p) {
    AlarmManager m = c.getSystemService(AlarmManager.class);
    if (Build.VERSION.SDK_INT < 31 || m.canScheduleExactAlarms()) m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p); else m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
  }
  private static PendingIntent alarme(Context c, String id, boolean soneca) {
    return PendingIntent.getBroadcast(c, 0, new Intent(c, Alarme.class).setAction(soneca ? "soneca" : "aviso").setData(Uri.parse("atlas://aviso/" + Uri.encode(id))), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }
  static void adiar(Context c, String id) { c.getSystemService(NotificationManager.class).cancel(N_AVISO); na(c, System.currentTimeMillis() + 30 * 60000L, alarme(c, id, true)); }

  static void tocar(Context c, String id, boolean soneca) {
    for (JSONObject a : Guarda.avisos(c)) if (id.equals(a.optString("id"))) {
      long agora = System.currentTimeMillis(); ZoneId z = ZoneId.systemDefault(); if (!soneca) marcar(c, a, agora);
      List<String> l = new ArrayList<>(); JSONArray x = a.optJSONArray("txts"); for (int i = 0; x != null && i < x.length(); i++) l.add(x.optString(i));
      List<String[]> itens = new ArrayList<>(); JSONArray y = a.optJSONArray("itens"); for (int i = 0; y != null && i < y.length(); i++) { JSONArray q = y.optJSONArray(i); if (q != null) itens.add(new String[] { q.optString(0), q.optString(1) }); }
      String t = Regras.oQueFalta(id, itens, Guarda.feitos(c, Regras.dia(agora, z)), Regras.texto(l, agora, z)); if (t != null) mostrar(c, id, a.optString("tit", "ATLAS"), t, a.optString("url")); return;
    }
  }

  /** a mesma cara dos avisos de hoje: emblema, faixa e cor do app */
  static void mostrar(Context c, String id, String titulo, String texto, String url) {
    if (!pode(c)) return; canais(c);
    int h = java.time.LocalTime.now().getHour(); String k = url.contains("/enem/") ? "owl" : url.contains("/ingles/") ? "scroll" : url.contains("/treino/") ? "glove" : url.contains("/dieta/") ? "pom" : h >= 19 || h < 5 ? "lua" : "";
    int cor = k.equals("owl") ? 0xFF8FA9E0 : k.equals("scroll") ? 0xFF4FC9C4 : k.equals("glove") ? 0xFFE8804A : k.equals("pom") ? 0xFFD9718C : 0xFFE3B95B;
    String b = k.equals("owl") ? "Abrir a Trilha" : k.equals("scroll") ? "Abrir o Inglês" : k.equals("glove") ? "Abrir o Treino" : k.equals("pom") ? "Anotar agora" : "Abrir o ATLAS";
    Notification.Builder n = new Notification.Builder(c, CANAL).setSmallIcon(R.drawable.barra).setColor(cor).setContentTitle(titulo).setContentText(texto).setAutoCancel(true).setContentIntent(abrir(c, url)).setShowWhen(true).setCategory(Notification.CATEGORY_REMINDER)
      .addAction(new Notification.Action.Builder(null, b, abrir(c, url)).build());
    if (!id.equals("teste")) n.addAction(new Notification.Action.Builder(null, "Em 30 min", PendingIntent.getBroadcast(c, 0, new Intent(c, Alarme.class).setAction("adiar").setData(Uri.parse("atlas://aviso/" + Uri.encode(id))), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
    Bitmap e = arte(c, k.isEmpty() ? "icone-192.png" : "avisos/" + k + ".png"), f = k.isEmpty() ? null : arte(c, "avisos/faixa-" + k + ".png"); if (e != null) n.setLargeIcon(e);
    n.setStyle(f != null ? new Notification.BigPictureStyle().bigPicture(f).setSummaryText(texto) : new Notification.BigTextStyle().bigText(texto));
    c.getSystemService(NotificationManager.class).notify(N_AVISO, n.build());
  }
  static Bitmap arte(Context c, String nome) { try (InputStream i = c.getAssets().open("site/apps/hub/" + nome)) { return BitmapFactory.decodeStream(i); } catch (Exception e) { return null; } }
  static PendingIntent abrir(Context c, String url) {
    return PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).setAction(Intent.ACTION_VIEW).setData(Uri.parse(Site.nosso(url) ? url : Site.BASE + Site.HUB)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  /** cronômetro do estudo na tela bloqueada: quem conta é o Android, então não gasta bateria */
  static void crono(Context c, JSONObject o) {
    NotificationManager m = c.getSystemService(NotificationManager.class); if (o == null || o.optLong("de") <= 0) { m.cancel(N_CRONO); return; } if (!pode(c)) return; canais(c);
    boolean parado = o.optBoolean("parado"); long de = o.optLong("de"); int min = o.optInt("min");
    Notification.Builder n = new Notification.Builder(c, CRONO).setSmallIcon(R.drawable.barra).setColor(0xFF8FA9E0).setContentTitle(o.optString("t", "Estudando")).setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PUBLIC)
      .setCategory(Notification.CATEGORY_STOPWATCH).setContentIntent(abrir(c, Site.BASE + "apps/enem/#hoje"));
    if (parado) n.setContentText("Pausado em " + o.optInt("feito") + " min").setShowWhen(false); else n.setUsesChronometer(true).setWhen(de).setShowWhen(true).setContentText(min > 0 ? "Meta: " + min + " min" : "Sessão livre");
    Bitmap e = arte(c, "avisos/owl.png"); if (e != null) n.setLargeIcon(e); m.notify(N_CRONO, n.build());
  }
  private Avisos() { }
}
