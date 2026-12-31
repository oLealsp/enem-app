package io.github.olealsp.atlas;

import android.content.*;
import android.net.Uri;

public class Alarme extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) {
    Uri u = i.getData(); String id = u == null ? null : u.getLastPathSegment(); if (id == null || i.getAction() == null) return;
    if (i.getAction().equals("adiar")) Avisos.adiar(c, id); else Avisos.tocar(c, id, i.getAction().equals("soneca"));
  }
}
