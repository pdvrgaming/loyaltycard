"""
PDVR Gaming — Live Visual QA & Responsiveness Suite
-------------------------------------------------
By default, opens a visible Chrome/Edge browser against your GitHub Pages URL
(https://pdvrgaming.github.io/loyaltycard/) so you can watch every test live.

Options:
  --local       Test local workspace files via built-in HTTP server instead of GitHub Pages
  --url <URL>   Test a custom URL
  --headless    Run browser hidden in background
  --slowmo <ms> Delay between actions in ms (default: 500 in visible mode)
"""

from __future__ import annotations

import argparse
import functools
import html
import http.server
import json
import os
import re
import socketserver
import threading
import time
from dataclasses import asdict, dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

from playwright.sync_api import Browser, BrowserContext, Page, sync_playwright

DEFAULT_GIT_PAGES_URL = "https://pdvrgaming.github.io/loyaltycard/"
QA_DIR = Path(__file__).resolve().parent
REPO_DIR = QA_DIR.parent
SCREENSHOT_DIR = QA_DIR / "screenshots"
REPORT_DIR = QA_DIR / "reports"


@dataclass
class CheckResult:
    name: str
    viewport: str
    status: str  # PASS | FAIL | WARN
    details: str
    duration_ms: int = 0
    screenshot: Optional[str] = None
    responsiveness: Dict[str, Any] = field(default_factory=dict)
    console_errors: List[str] = field(default_factory=list)
    console_warnings: List[str] = field(default_factory=list)
    http_errors: List[str] = field(default_factory=list)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:
        pass


def start_local_server(directory: Path) -> tuple[socketserver.TCPServer, str]:
    handler = functools.partial(QuietHandler, directory=str(directory))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, f"http://127.0.0.1:{port}"


def load_local_env(env_path: Path) -> None:
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def launch_browser(pw, headless: bool, slow_mo: int) -> Browser:
    for channel in ("chrome", "msedge"):
        try:
            return pw.chromium.launch(channel=channel, headless=headless, slow_mo=slow_mo)
        except Exception:
            continue
    return pw.chromium.launch(headless=headless, slow_mo=slow_mo)


def attach_listeners(
    page: Page,
    console_errs: List[str],
    console_warns: List[str],
    http_errs: List[str],
) -> None:
    def on_console(msg):
        if msg.type == "error":
            console_errs.append(msg.text)
        elif msg.type == "warning":
            console_warns.append(msg.text)

    def on_page_error(err):
        console_errs.append(f"Uncaught PageError: {err}")

    def on_response(resp):
        if resp.status >= 400:
            http_errs.append(f"{resp.status} {resp.url}")

    page.on("console", on_console)
    page.on("pageerror", on_page_error)
    page.on("response", on_response)


def measure_responsiveness(page: Page) -> Dict[str, Any]:
    return page.evaluate("""() => {
      const vw = window.innerWidth;
      const sw = document.documentElement.scrollWidth;
      const buttons = Array.from(document.querySelectorAll('button, a'))
        .filter(el => el.offsetParent !== null);
      const tinyButtons = buttons
        .filter(el => el.getBoundingClientRect().height < 28)
        .map(el => el.innerText.trim().slice(0, 24));
      return {
        viewportWidth: vw,
        scrollWidth: sw,
        horizontalOverflow: sw > vw,
        visibleButtons: buttons.length,
        smallButtonsCount: tinyButtons.length
      };
    }""")


def save_shot(page: Page, filename: str) -> str:
    SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)
    path = SCREENSHOT_DIR / filename
    page.screenshot(path=str(path), full_page=True)
    return f"../screenshots/{filename}"


def has_sparkle_or_emoji(text: str) -> bool:
    return bool(re.search(r"[\u2728\u2B50\u2605\u2606\U0001F300-\U0001FAFF]", text))


def show_live_step_banner(page: Page, label: str) -> None:
    try:
        page.evaluate(
            """(msg) => {
              let b = document.getElementById('qa-live-banner');
              if (!b) {
                b = document.createElement('div');
                b.id = 'qa-live-banner';
                b.style.cssText = 'position:fixed;bottom:76px;left:12px;z-index:99999;background:#0f172a;color:#fff;padding:6px 12px;border-radius:999px;font:700 11px/1.2 system-ui;box-shadow:0 6px 18px rgba(0,0,0,0.25);pointer-events:none;';
                document.body.appendChild(b);
              }
              b.textContent = msg;
            }""",
            label,
        )
    except Exception:
        pass


def build_portal_url(base_url: str, page_name: str) -> str:
    clean = base_url.split("?")[0].rstrip("/") + "/"
    return f"{clean}{page_name}" if page_name else clean


def wait_for_app_ready(page: Page, timeout_ms: int = 15000) -> None:
    page.wait_for_selector(
        "#reg-name, #cust-login-mobile, #login-id, #setup-username, .bg-rose-50",
        state="visible",
        timeout=timeout_ms,
    )
    page.wait_for_timeout(300)


def run_suite(base_url: str, headless: bool, slow_mo: int) -> List[CheckResult]:
    results: List[CheckResult] = []

    with sync_playwright() as pw:
        browser = launch_browser(pw, headless=headless, slow_mo=slow_mo)

        # ------------------------------------------------------------------
        # 1 & 2. MOBILE VIEWPORT (390x844)
        # ------------------------------------------------------------------
        mobile_ctx: BrowserContext = browser.new_context(
            viewport={"width": 390, "height": 844},
            device_scale_factor=2,
            is_mobile=True,
            has_touch=True,
        )

        # Check 1: Customer Signup & Responsiveness (Mobile)
        print("[QA] 1/5 Customer Signup & Mobile Responsiveness (390x844)...", flush=True)
        t0 = time.time()
        c_errs, c_warns, h_errs = [], [], []
        page = mobile_ctx.new_page()
        attach_listeners(page, c_errs, c_warns, h_errs)
        try:
            resp = page.goto(base_url, wait_until="load", timeout=25000)
            page.wait_for_timeout(1500)

            if resp and resp.status == 404:
                shot = save_shot(page, "01_customer_signup_mobile.png")
                results.append(CheckResult(
                    name="Customer Signup (Mobile)",
                    viewport="390x844",
                    status="FAIL",
                    details=f"Target URL returned HTTP 404 ({base_url}). Enable GitHub Pages in repo Settings -> Pages.",
                    duration_ms=int((time.time() - t0) * 1000),
                    screenshot=shot,
                    console_errors=c_errs,
                    console_warnings=c_warns,
                    http_errors=h_errs,
                ))
                mobile_ctx.close()
                browser.close()
                return results

            wait_for_app_ready(page)
            show_live_step_banner(page, "QA 1/5: Customer Signup (Mobile)")
            body_text = page.inner_text("body")
            has_form = page.locator("#reg-name").is_visible()
            has_nav = page.locator("#bottom-nav").is_visible()
            no_sparkles = not has_sparkle_or_emoji(page.content())
            has_fb_403 = "Connection Blocked (Firebase 403)" in body_text or any("403" in e for e in h_errs)

            if has_form:
                page.fill("#reg-name", "QA Test Player")
                page.fill("#reg-mobile", "9876500001")
                sample_logo = REPO_DIR / "pdvr_logo-D3KNpztM.png"
                page.locator("#reg-photo-input").set_input_files(str(sample_logo))
                page.wait_for_timeout(400)
                kept_name = page.input_value("#reg-name") == "QA Test Player"
                kept_mobile = page.input_value("#reg-mobile") == "9876500001"
                preview_has_img = page.locator("#reg-preview-box img").count() == 1
                no_initials_btn = page.get_by_role("button", name="Initials Avatar").count() == 0
                has_staff_note = "a photo is required for staff verification." in page.inner_text("body").lower()
            else:
                kept_name = kept_mobile = preview_has_img = no_initials_btn = has_staff_note = False

            resp_metrics = measure_responsiveness(page)
            shot = save_shot(page, "01_customer_signup_mobile.png")

            ok_ui = has_form and has_nav and no_sparkles and kept_name and kept_mobile and preview_has_img and no_initials_btn and has_staff_note
            ok_resp = not resp_metrics.get("horizontalOverflow", True)

            if not ok_ui or not ok_resp:
                status = "FAIL"
                details = (
                    f"Failed UI/responsiveness (form={has_form}, nav={has_nav}, noSparkles={no_sparkles}, "
                    f"keptFields={kept_name and kept_mobile}, overflow={resp_metrics.get('horizontalOverflow')})."
                )
            elif has_fb_403 or h_errs or c_errs:
                status = "WARN"
                details = (
                    "Mobile UI & responsiveness passed (0 overflow), but console/HTTP errors occurred "
                    "(e.g. Firebase 403)."
                )
            else:
                status = "PASS"
                details = "Mobile UI, responsiveness (0 overflow), no-emoji check, and avatar preview passed."

            results.append(CheckResult(
                name="Customer Signup (Mobile)",
                viewport="390x844",
                status=status,
                details=details,
                duration_ms=int((time.time() - t0) * 1000),
                screenshot=shot,
                responsiveness=resp_metrics,
                console_errors=c_errs,
                console_warnings=c_warns,
                http_errors=h_errs,
            ))
        except Exception as exc:
            results.append(CheckResult(
                name="Customer Signup (Mobile)",
                viewport="390x844",
                status="FAIL",
                details=f"Exception: {exc}",
                duration_ms=int((time.time() - t0) * 1000),
                console_errors=c_errs,
                console_warnings=c_warns,
                http_errors=h_errs,
            ))
        finally:
            page.close()

        # Check 2: Customer Card Auth & Stranger Block (?member=PDVR-1003) (Mobile)
        print("[QA] 2/5 Customer Pass Security & Login (Mobile 390x844)...", flush=True)
        t0 = time.time()
        c_errs, c_warns, h_errs = [], [], []
        page = mobile_ctx.new_page()
        attach_listeners(page, c_errs, c_warns, h_errs)
        try:
            stranger_url = base_url.split("?")[0].rstrip("/") + "/?member=PDVR-1003"
            page.goto(stranger_url, wait_until="load", timeout=25000)
            wait_for_app_ready(page)
            show_live_step_banner(page, "QA 2/5: Pass Security Check (?member=PDVR-1003)")
            mobile_visible = page.locator("#cust-login-mobile").is_visible()
            pin_visible = page.locator("#cust-login-pin").is_visible()
            card_leaked = "PDVR Gaming VIP Pass" in page.inner_text("body")
            if mobile_visible and pin_visible:
                page.fill("#cust-login-mobile", "9876543210")
                page.fill("#cust-login-pin", "0000")
            resp_metrics = measure_responsiveness(page)
            shot = save_shot(page, "02_customer_lookup_mobile.png")
            ok = mobile_visible and pin_visible and (not card_leaked) and not resp_metrics.get("horizontalOverflow", True)
            results.append(CheckResult(
                name="Customer Pass Security & Login (Mobile)",
                viewport="390x844",
                status="PASS" if ok else "FAIL",
                details=(
                    "Stranger ?member=PDVR-1003 blocked; Mobile + 4-digit PIN login shown (0 overflow)."
                    if ok else f"Security check failed (mobile={mobile_visible}, pin={pin_visible}, leaked={card_leaked})."
                ),
                duration_ms=int((time.time() - t0) * 1000),
                screenshot=shot,
                responsiveness=resp_metrics,
                console_errors=c_errs,
                console_warnings=c_warns,
                http_errors=h_errs,
            ))
        except Exception as exc:
            results.append(CheckResult(
                name="Customer Pass Security & Login (Mobile)",
                viewport="390x844",
                status="FAIL",
                details=f"Exception: {exc}",
                duration_ms=int((time.time() - t0) * 1000),
            ))
        finally:
            page.close()

        # Check 3: Admin Login / First-Time Setup (Mobile)
        print("[QA] 3/5 Admin Login / Setup (Mobile 390x844)...", flush=True)
        t0 = time.time()
        c_errs, c_warns, h_errs = [], [], []
        page = mobile_ctx.new_page()
        attach_listeners(page, c_errs, c_warns, h_errs)
        try:
            admin_url = build_portal_url(base_url, "admin.html")
            page.goto(admin_url, wait_until="load", timeout=25000)
            wait_for_app_ready(page)
            show_live_step_banner(page, "QA 3/5: Admin PWA (Mobile)")
            manifest_href = page.locator("link[rel='manifest']").get_attribute("href") or ""
            is_setup = page.locator("#setup-username").is_visible()
            is_login = page.locator("#login-id").is_visible()
            select_count = page.locator("select").count()
            resp_metrics = measure_responsiveness(page)
            shot = save_shot(page, "03_admin_portal_mobile.png")
            has_403 = any("403" in e for e in h_errs) or "Connection Blocked" in page.inner_text("body")

            if (is_setup or is_login) and select_count == 0 and "manifest-admin" in manifest_href and not resp_metrics.get("horizontalOverflow", True):
                status = "WARN" if has_403 else "PASS"
                mode = "Owner First-Time Setup" if is_setup else "Admin Sign In"
                details = f"{mode} clean, responsive & dedicated Admin PWA manifest verified (0 dropdowns, 0 overflow)." + (
                    " Firebase 403 detected." if has_403 else ""
                )
            else:
                status = "FAIL"
                details = f"Unexpected Admin screen (setup={is_setup}, login={is_login}, selects={select_count}, manifest={manifest_href})."

            results.append(CheckResult(
                name="Admin Login / Setup (Mobile)",
                viewport="390x844",
                status=status,
                details=details,
                duration_ms=int((time.time() - t0) * 1000),
                screenshot=shot,
                responsiveness=resp_metrics,
                console_errors=c_errs,
                console_warnings=c_warns,
                http_errors=h_errs,
            ))
        except Exception as exc:
            results.append(CheckResult(
                name="Admin Login / Setup (Mobile)",
                viewport="390x844",
                status="FAIL",
                details=f"Exception: {exc}",
                duration_ms=int((time.time() - t0) * 1000),
            ))
        finally:
            page.close()

        mobile_ctx.close()

        # ------------------------------------------------------------------
        # 4. TABLET VIEWPORT (768x1024) — Staff Login Privacy & Responsiveness
        # ------------------------------------------------------------------
        print("[QA] 4/5 Staff Login & Tablet Responsiveness (768x1024)...", flush=True)
        tablet_ctx: BrowserContext = browser.new_context(viewport={"width": 768, "height": 1024})
        t0 = time.time()
        c_errs, c_warns, h_errs = [], [], []
        page = tablet_ctx.new_page()
        attach_listeners(page, c_errs, c_warns, h_errs)
        try:
            staff_url = build_portal_url(base_url, "staff.html")
            page.goto(staff_url, wait_until="load", timeout=25000)
            wait_for_app_ready(page)
            show_live_step_banner(page, "QA 4/5: Staff PWA (Tablet 768x1024)")
            manifest_href = page.locator("link[rel='manifest']").get_attribute("href") or ""
            has_id = page.locator("#login-id").is_visible()
            has_pw = page.locator("#login-pw").is_visible()
            select_count = page.locator("select").count()
            body_lower = page.inner_text("body").lower()
            no_leaked_hints = ("1234" not in body_lower) and ("staff01" not in body_lower) and ("rahul" not in body_lower)
            resp_metrics = measure_responsiveness(page)
            shot = save_shot(page, "04_staff_login_tablet.png")

            ok = has_id and has_pw and select_count == 0 and no_leaked_hints and ("manifest-staff" in manifest_href) and not resp_metrics.get("horizontalOverflow", True)
            results.append(CheckResult(
                name="Staff Login & Tablet Responsiveness",
                viewport="768x1024",
                status="PASS" if ok else "FAIL",
                details=(
                    "Minimalistic Staff ID + PIN & dedicated Staff PWA manifest verified on tablet (0 dropdowns, 0 overflow)."
                    if ok else f"Failed (id={has_id}, pw={has_pw}, selects={select_count}, clean={no_leaked_hints}, manifest={manifest_href})."
                ),
                duration_ms=int((time.time() - t0) * 1000),
                screenshot=shot,
                responsiveness=resp_metrics,
                console_errors=c_errs,
                console_warnings=c_warns,
                http_errors=h_errs,
            ))
        except Exception as exc:
            results.append(CheckResult(
                name="Staff Login & Tablet Responsiveness",
                viewport="768x1024",
                status="FAIL",
                details=f"Exception: {exc}",
                duration_ms=int((time.time() - t0) * 1000),
            ))
        finally:
            page.close()
        tablet_ctx.close()

        # ------------------------------------------------------------------
        # 5. DESKTOP VIEWPORT (1280x800) + PWA ASSETS CHECK
        # ------------------------------------------------------------------
        print("[QA] 5/5 Desktop Responsiveness & PWA Assets (1280x800)...", flush=True)
        desktop_ctx: BrowserContext = browser.new_context(viewport={"width": 1280, "height": 800})
        t0 = time.time()
        c_errs, c_warns, h_errs = [], [], []
        page = desktop_ctx.new_page()
        attach_listeners(page, c_errs, c_warns, h_errs)
        try:
            page.goto(base_url, wait_until="load", timeout=25000)
            wait_for_app_ready(page)
            show_live_step_banner(page, "QA 5/5: Desktop & PWA Check (1280x800)")
            resp_metrics = measure_responsiveness(page)
            shot = save_shot(page, "05_customer_desktop.png")

            asset_issues = []
            base_clean = base_url.split("?")[0].rstrip("/")
            for asset in (
                "app.js",
                "staff.html",
                "admin.html",
                "manifest.webmanifest",
                "manifest-staff.webmanifest",
                "manifest-admin.webmanifest",
                "icon.svg",
                "pdvr_logo-D3KNpztM.png",
                "sw.js",
                "firebase-config.js",
            ):
                r = desktop_ctx.request.get(f"{base_clean}/{asset}")
                if r.status != 200:
                    asset_issues.append(f"{asset} -> HTTP {r.status}")

            has_overflow = resp_metrics.get("horizontalOverflow", True)
            if has_overflow or asset_issues:
                status = "FAIL"
                details = f"Desktop issues: horizontalOverflow={has_overflow}, assets={asset_issues}"
            elif h_errs or c_errs:
                status = "WARN"
                details = "Desktop layout & PWA assets HTTP 200 passed, with Firebase/console errors logged."
            else:
                status = "PASS"
                details = "Desktop layout (0 overflow) and all PWA assets loaded HTTP 200."

            results.append(CheckResult(
                name="Desktop Layout & PWA Assets",
                viewport="1280x800",
                status=status,
                details=details,
                duration_ms=int((time.time() - t0) * 1000),
                screenshot=shot,
                responsiveness=resp_metrics,
                console_errors=c_errs,
                console_warnings=c_warns,
                http_errors=h_errs,
            ))
        except Exception as exc:
            results.append(CheckResult(
                name="Desktop Layout & PWA Assets",
                viewport="1280x800",
                status="FAIL",
                details=f"Exception: {exc}",
                duration_ms=int((time.time() - t0) * 1000),
            ))
        finally:
            page.close()
        desktop_ctx.close()

        browser.close()

    return results


def write_reports(target_url: str, results: List[CheckResult]) -> tuple[Path, Path]:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    summary = {
        "target_url": target_url,
        "generated_at": now_str,
        "total": len(results),
        "passed": sum(1 for r in results if r.status == "PASS"),
        "warned": sum(1 for r in results if r.status == "WARN"),
        "failed": sum(1 for r in results if r.status == "FAIL"),
        "results": [asdict(r) for r in results],
    }

    json_path = REPORT_DIR / "qa_report.json"
    json_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    badge_colors = {
        "PASS": "background:#dcfce7;color:#166534;border:1px solid #86efac;",
        "WARN": "background:#fef3c7;color:#92400e;border:1px solid #fcd34d;",
        "FAIL": "background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;",
    }

    cards_html = []
    for r in results:
        bstyle = badge_colors.get(r.status, "")
        resp_html = ""
        if r.responsiveness:
            ov = "YES" if r.responsiveness.get("horizontalOverflow") else "NO"
            resp_html = (
                f"<div class='respbox'><strong>Responsiveness ({html.escape(r.viewport)}):</strong> "
                f"Viewport {r.responsiveness.get('viewportWidth')}px • "
                f"ScrollWidth {r.responsiveness.get('scrollWidth')}px • "
                f"Overflow: <strong>{ov}</strong></div>"
            )

        errs_html = ""
        if r.console_errors or r.http_errors:
            items = "".join(f"<li><code>{html.escape(e)}</code></li>" for e in (r.http_errors + r.console_errors))
            errs_html = f"<div class='errbox'><strong>Console &amp; Network Errors ({len(r.http_errors) + len(r.console_errors)}):</strong><ul>{items}</ul></div>"

        warns_html = ""
        if r.console_warnings:
            w_items = "".join(f"<li><code>{html.escape(w)}</code></li>" for w in r.console_warnings)
            warns_html = f"<div class='warnbox'><strong>Console Warnings ({len(r.console_warnings)}):</strong><ul>{w_items}</ul></div>"

        img_html = (
            f"<a href='{html.escape(r.screenshot)}' target='_blank'>"
            f"<img src='{html.escape(r.screenshot)}' alt='{html.escape(r.name)}' /></a>"
            if r.screenshot else ""
        )

        cards_html.append(f"""
        <div class="card">
          <div class="card-head">
            <div>
              <h3>{html.escape(r.name)}</h3>
              <p class="meta">{html.escape(r.viewport)} &bull; {r.duration_ms} ms</p>
            </div>
            <span class="badge" style="{bstyle}">{r.status}</span>
          </div>
          <p class="details">{html.escape(r.details)}</p>
          {resp_html}
          {errs_html}
          {warns_html}
          {img_html}
        </div>
        """)

    html_doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PDVR Gaming QA Report</title>
  <style>
    body {{ font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; }}
    .wrap {{ max-width: 1120px; margin: 0 auto; }}
    .header {{ background: #fff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 20px 24px; margin-bottom: 20px; }}
    .header h1 {{ margin: 0 0 6px; font-size: 22px; }}
    .stats {{ display: flex; gap: 12px; flex-wrap: wrap; margin-top: 12px; }}
    .stat {{ padding: 8px 14px; border-radius: 12px; font-weight: 700; font-size: 13px; background: #f1f5f9; }}
    .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap: 18px; }}
    .card {{ background: #fff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 18px; display: flex; flex-direction: column; gap: 10px; }}
    .card-head {{ display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }}
    .card-head h3 {{ margin: 0; font-size: 15px; }}
    .meta {{ margin: 2px 0 0; font-size: 12px; color: #64748b; }}
    .badge {{ padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; }}
    .details {{ margin: 0; font-size: 13px; color: #334155; line-height: 1.5; }}
    .respbox {{ background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 12px; padding: 8px 12px; font-size: 12px; color: #1e293b; }}
    .errbox {{ background: #fff1f2; border: 1px solid #fecdd3; border-radius: 12px; padding: 10px 12px; font-size: 12px; color: #881337; }}
    .warnbox {{ background: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 10px 12px; font-size: 12px; color: #78350f; }}
    .errbox ul, .warnbox ul {{ margin: 6px 0 0; padding-left: 18px; word-break: break-word; }}
    img {{ width: 100%; border-radius: 12px; border: 1px solid #cbd5e1; margin-top: auto; }}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="header">
      <h1>PDVR Gaming — Live Visual QA &amp; Responsiveness Report</h1>
      <div class="meta">Target: <code>{html.escape(target_url)}</code> &bull; Run at: {html.escape(now_str)}</div>
      <div class="stats">
        <span class="stat">Total: {summary['total']}</span>
        <span class="stat" style="background:#dcfce7;color:#166534;">PASS: {summary['passed']}</span>
        <span class="stat" style="background:#fef3c7;color:#92400e;">WARN: {summary['warned']}</span>
        <span class="stat" style="background:#fee2e2;color:#991b1b;">FAIL: {summary['failed']}</span>
      </div>
    </div>
    <div class="grid">{''.join(cards_html)}</div>
  </div>
</body>
</html>
"""
    html_path = REPORT_DIR / "qa_report.html"
    html_path.write_text(html_doc, encoding="utf-8")
    return html_path, json_path


def main() -> int:
    parser = argparse.ArgumentParser(description="Live visual QA suite for PDVR Gaming Loyalty App.")
    parser.add_argument("--url", help=f"Custom URL (default: {DEFAULT_GIT_PAGES_URL})")
    parser.add_argument("--local", action="store_true", help="Test local repo files via built-in HTTP server")
    parser.add_argument("--headless", action="store_true", help="Hide browser window")
    parser.add_argument("--slowmo", type=int, default=500, help="Delay in ms between actions when visible (default: 500)")
    args = parser.parse_args()

    load_local_env(QA_DIR / ".env")

    httpd = None
    try:
        if args.local:
            httpd, target_url = start_local_server(REPO_DIR)
        elif args.url:
            target_url = args.url.strip()
        else:
            target_url = DEFAULT_GIT_PAGES_URL

        slow_mo = 0 if args.headless else max(0, args.slowmo)
        print(f"[QA] Mode: {'Headless' if args.headless else f'Live Visible Browser (slowmo={slow_mo}ms)'}", flush=True)
        print(f"[QA] Testing URL: {target_url}", flush=True)

        results = run_suite(target_url, headless=args.headless, slow_mo=slow_mo)
        html_path, json_path = write_reports(target_url, results)

        for r in results:
            print(f"[{r.status}] {r.name} [{r.viewport}] ({r.duration_ms}ms) -> {r.details}")

        print(f"\n[QA] Visual report: {html_path}")
        print(f"[QA] JSON report:   {json_path}")

        has_fail = any(r.status == "FAIL" for r in results)
        return 1 if has_fail else 0
    except KeyboardInterrupt:
        print("\n[QA] Cancelled by user.")
        return 130
    finally:
        if httpd:
            httpd.shutdown()
            httpd.server_close()


if __name__ == "__main__":
    raise SystemExit(main())
