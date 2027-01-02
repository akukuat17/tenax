package io.github.akukuat17.tenax;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.OutputStream;

/** Menyimpan gambar PNG ke Galeri (Pictures/Tenax). Tanpa izin tambahan di Android 10 ke atas. */
@CapacitorPlugin(name = "Galeri")
public class GaleriPlugin extends Plugin {
    @PluginMethod
    public void save(PluginCall call) {
        String name = call.getString("name");
        String data = call.getString("data");
        if (name == null || data == null) {
            call.reject("Data gambar kosong");
            return;
        }
        // Android 9 ke bawah butuh izin penyimpanan; aplikasi memakai menu bagikan sebagai gantinya.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.reject("TIDAK_DIDUKUNG");
            return;
        }
        ContentResolver resolver = getContext().getContentResolver();
        ContentValues values = new ContentValues();
        values.put(MediaStore.Images.Media.DISPLAY_NAME, name);
        values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
        values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Tenax");
        Uri uri = null;
        try {
            uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
            if (uri == null) throw new IllegalStateException("Galeri tidak tersedia");
            try (OutputStream out = resolver.openOutputStream(uri)) {
                out.write(Base64.decode(data, Base64.DEFAULT));
            }
            call.resolve();
        } catch (Exception e) {
            if (uri != null) resolver.delete(uri, null, null);
            call.reject("Gagal menyimpan ke Galeri", e);
        }
    }
}
