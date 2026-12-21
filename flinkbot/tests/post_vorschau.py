"""Lokaler Browsertest. Playwright und Chromium, keine externen Anfragen."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
def local(route):
    url = route.request.url
    if url.startswith("https://test.invalid/"):
        file = root / url.split("/")[-1]
        if file.is_file() and file.suffix in (".js", ".html"):
            return route.fulfill(path=file)
    route.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width":390, "height":844})
    page.route("**/*", local)
    page.goto("https://test.invalid/index.html")
    page.evaluate("""() => {
        window.out=[];
        postTeilen = t => out.push(t);
        gToken = () => '';
        $('post_frage').value='Bitte a@example.invalid prüfen';
        $('ov_post').classList.add('offen');
    }""")
    def run(code):
        return page.evaluate("() => {"+code+"}")
    assert not page.is_checked("#post_verlauf")
    run("postSenden()")
    assert page.is_visible("#post_kopie")
    preview = page.input_value("#post_kopie")
    assert "[MAIL_1]" in preview and "a@example" not in preview
    assert run("return out.length") == 0
    run("postVerwerfen();postFreigeben();postSenden();$('post_frage').value='neu';postFreigeben()")
    assert run("return out.length") == 0
    run("$('post_frage').value='sk-'+'x'.repeat(22);postSenden();postFreigeben()")
    assert run("return out.length") == 0
    run("$('post_frage').value='a@example.invalid';postSenden()")
    expected = page.input_value("#post_kopie")
    run("postFreigeben();postFreigeben()")
    assert run("return out") == [expected]
    run("postSenden();gToken=()=> 'demo';postFreigeben()")
    assert run("return out.length") == 1
    run("""window.calls=0;funkId=()=>Promise.resolve('probe');
        window.fetch=()=>{calls++;return Promise.resolve({ok:false,status:429})};
        postSenden();postFreigeben()""")
    page.wait_for_function("document.getElementById('post_info').textContent.includes('unbestätigt')", timeout=2500)
    assert run("return [calls,out.length]") == [1,1]
    run("window.FBSchleuse=null;postSenden();postFreigeben()")
    assert run("return [calls,out.length]") == [1,1]
    browser.close()
    print("Post-Vorschau im Chromium-Test bestanden")
