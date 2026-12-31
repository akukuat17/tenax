package io.github.akukuat17.tenax;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Mengganti ikon peluncur lewat activity-alias di AndroidManifest. */
@CapacitorPlugin(name = "Ikon")
public class IkonPlugin extends Plugin {
    private String pilihan;

    @PluginMethod
    public void set(PluginCall call) {
        pilihan = "panah".equals(call.getString("name")) ? "panah" : "barbel";
        call.resolve();
    }

    // Diterapkan saat aplikasi ditinggalkan: di sebagian HP, mengganti alias
    // saat masih dibuka membuat aplikasinya tertutup.
    @Override
    protected void handleOnStop() {
        super.handleOnStop();
        if (pilihan == null) return;
        boolean panah = pilihan.equals("panah");
        // Nyalakan yang baru dulu supaya selalu ada satu ikon.
        atur(panah ? "IkonPanah" : "IkonBarbel", true);
        atur(panah ? "IkonBarbel" : "IkonPanah", false);
    }

    private void atur(String alias, boolean aktif) {
        Context c = getContext();
        ComponentName nama = new ComponentName(c, c.getPackageName() + "." + alias);
        c.getPackageManager().setComponentEnabledSetting(
                nama,
                aktif ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                      : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                PackageManager.DONT_KILL_APP);
    }
}
