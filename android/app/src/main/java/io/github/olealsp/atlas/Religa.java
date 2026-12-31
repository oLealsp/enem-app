package io.github.olealsp.atlas;

import android.content.*;

/** Celular reiniciado, aplicativo atualizado ou relógio mudado: marca os avisos de novo e refaz o widget. */
public class Religa extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) { Avisos.agendar(c); Widget.todos(c); }
}
