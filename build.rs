// The dashboard (web/dist) is embedded into the binary; rebuild when it changes,
// including when Vite renames its hashed asset files.
fn main() {
    println!("cargo:rerun-if-changed=web/dist");
    println!("cargo:rerun-if-changed=assets/icon.ico");

    #[cfg(windows)]
    {
        let mut res = winres::WindowsResource::new();
        res.set_icon("assets/icon.ico");
        res.set("ProductName", "MY OFFICE");
        res.set("FileDescription", "MY OFFICE - Multi-Agent AI Studio");
        let _ = res.compile();
    }
}
