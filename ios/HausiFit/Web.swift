import SwiftUI
import WebKit
import UniformTypeIdentifiers

/// Zeigt eine dauerhaft geladene Seite. Beide Seiten bleiben im Speicher, der Wechsel ist deshalb sofort da.
struct WebAnsicht: UIViewRepresentable {
    let web: WKWebView, sichtbar: Bool
    func makeUIView(context: Context) -> WKWebView { web }
    func updateUIView(_ v: WKWebView, context: Context) { v.isHidden = !sichtbar }
}

/// Liefert die mitgelieferten Seiten unter hausifit://app/… aus. Funktioniert ohne Internet.
final class Lieferant: NSObject, WKURLSchemeHandler {
    private let wurzel = Bundle.main.resourceURL!.appendingPathComponent("www", isDirectory: true).standardizedFileURL
    func webView(_ w: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        var pfad = url.path.isEmpty ? "/" : url.path
        if pfad.hasSuffix("/") { pfad += "index.html" }
        let datei = wurzel.appendingPathComponent(String(pfad.dropFirst())).standardizedFileURL
        let da = datei.path.hasPrefix(wurzel.path + "/") ? try? Data(contentsOf: datei) : nil
        let typ = ["js": "text/javascript", "css": "text/css", "html": "text/html", "woff2": "font/woff2"][datei.pathExtension]
            ?? UTType(filenameExtension: datei.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        let kopf = ["Content-Type": typ.hasPrefix("text") ? typ + "; charset=utf-8" : typ, "Content-Length": "\(da?.count ?? 0)", "Cache-Control": "no-cache", "Access-Control-Allow-Origin": "*"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: da == nil ? 404 : 200, httpVersion: "HTTP/1.1", headerFields: kopf)!)
        task.didReceive(da ?? Data())
        task.didFinish()
    }
    func webView(_ w: WKWebView, stop task: WKURLSchemeTask) {}
}

extension Kern: WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    static func seite(_ pfad: String) -> WKWebView {
        let k = WKWebViewConfiguration()
        k.setURLSchemeHandler(Lieferant(), forURLScheme: "hausifit")
        k.websiteDataStore = .default()
        k.allowsInlineMediaPlayback = true
        #if PROBE
        k.userContentController.addUserScript(WKUserScript(source: "{const p=m=>{try{webkit.messageHandlers.hausi.postMessage({t:'konsole',m:String(m)})}catch{}};const e=console.error;console.error=(...a)=>{p(a.map(x=>x&&x.stack||x).join(' '));e(...a)};addEventListener('error',x=>p('error '+x.message));addEventListener('unhandledrejection',x=>p('reject '+(x.reason&&x.reason.code||x.reason)));setTimeout(()=>p(location.pathname+' FB='+(!!window.FB)+' '+localStorage.length),6000)}", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        #endif
        #if DEBUG
        // Beispieldaten nur für Bildschirmfotos im Simulator
        if UserDefaults.standard.bool(forKey: "abgemeldet") {
            k.userContentController.addUserScript(WKUserScript(source: "if(!sessionStorage.neu){sessionStorage.neu=1;localStorage.clear();localStorage.demo=1}", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        } else if let d = ProcessInfo.processInfo.environment["DEMO"], !d.isEmpty {
            k.userContentController.addUserScript(WKUserScript(source: "if(!localStorage.demo){const d=JSON.parse(atob('\(d)'));localStorage.demo=1;for(const k in d)localStorage[k]=JSON.stringify(d[k])}", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        #endif
        let w = WKWebView(frame: .zero, configuration: k)
        w.isOpaque = false; w.backgroundColor = .clear
        w.scrollView.contentInsetAdjustmentBehavior = .never
        w.scrollView.showsVerticalScrollIndicator = false
        w.allowsLinkPreview = false
        #if DEBUG
        w.isInspectable = true
        #endif
        w.load(URLRequest(url: URL(string: "hausifit://app/\(pfad)")!))
        return w
    }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.request.url?.scheme == "hausifit", let d = m.body as? [String: Any], let t = d["t"] as? String else { return }
        nachricht(t, d, von: m.webView)
    }
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) { seiteFertig(w) }
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { w.reload() }
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let u = a.request.url else { return .cancel }
        if u.scheme == "hausifit" || u.scheme == "about" || u.scheme == "blob" { return .allow }
        if a.targetFrame?.isMainFrame ?? true, ["https", "mailto"].contains(u.scheme ?? "") { await UIApplication.shared.open(u) }
        return .cancel
    }
    func webView(_ w: WKWebView, createWebViewWith k: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url, u.scheme == "https" { UIApplication.shared.open(u) }
        return nil
    }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage t: String, initiatedByFrame f: WKFrameInfo) async -> Bool {
        await withCheckedContinuation { k in
            let a = UIAlertController(title: nil, message: t, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "Abbrechen", style: .cancel) { _ in k.resume(returning: false) })
            a.addAction(UIAlertAction(title: "Ja", style: .destructive) { _ in k.resume(returning: true) })
            guard let v = UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.keyWindow?.rootViewController }).first, v.presentedViewController == nil else { return k.resume(returning: false) }
            v.present(a, animated: true)
        }
    }
}
