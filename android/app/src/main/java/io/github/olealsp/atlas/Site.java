package io.github.olealsp.atlas;

import java.util.Map;

/** Endereço dos apps e a cópia deles que vem dentro do aplicativo. Sem Android aqui: dá para testar no computador. */
final class Site {
  static final String BASE = BuildConfig.SITE, ORIGEM = origem(BASE), HUB = "apps/hub/";
  private static final Map<String, String> TIPOS = Map.ofEntries(Map.entry("html", "text/html"), Map.entry("js", "text/javascript"), Map.entry("css", "text/css"), Map.entry("json", "application/json"),
      Map.entry("webmanifest", "application/manifest+json"), Map.entry("svg", "image/svg+xml"), Map.entry("png", "image/png"), Map.entry("jpg", "image/jpeg"), Map.entry("webp", "image/webp"), Map.entry("woff2", "font/woff2"), Map.entry("txt", "text/plain"), Map.entry("mp3", "audio/mpeg"));

  static String origem(String url) { int i = url.indexOf('/', 8); return i < 0 ? url : url.substring(0, i); }

  /** caminho dentro da cópia, ou null se o endereço não é do ATLAS */
  static String caminho(String url) {
    if (url == null || !url.startsWith(BASE)) return null;
    String p = url.substring(BASE.length()); int i = p.indexOf('#'); if (i >= 0) p = p.substring(0, i); i = p.indexOf('?'); if (i >= 0) p = p.substring(0, i);
    if (p.contains("..") || p.contains("%2e") || p.contains("%2E")) return null;
    return p.isEmpty() || p.endsWith("/") ? p + "index.html" : p;
  }
  static String tipo(String caminho) { return TIPOS.getOrDefault(caminho.substring(caminho.lastIndexOf('.') + 1).toLowerCase(java.util.Locale.ROOT), "application/octet-stream"); }
  static boolean texto(String tipo) { return tipo.startsWith("text/") || tipo.contains("json") || tipo.contains("svg"); }
  static boolean nosso(String url) { return url != null && url.startsWith(BASE); }
  private Site() { }
}
