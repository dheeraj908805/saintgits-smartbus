SMARTBUS INITIAL RESEARCH RELEASE

Files:
- stop.html: QR-ready passenger information page for the Saintgits roadside stop.
- stop.js: loads the existing buses.json and route-source research.
- transport-data.json: structured stop metadata, corridor route candidates, and source records.

IMPORTANT DATA LIMITATIONS
1. Existing buses.json is a historical private-bus timetable, not a confirmed current schedule.
2. The public KSRTC routes listed are corridor research candidates. Available sources do not confirm they stop at the Saintgits roadside stop.
3. No current stop-specific public timetable or live GPS feed has been verified. Therefore this release intentionally does not show an arrival countdown.
4. The existing index.html, app.js, style.css, schedule.html and buses.json are not replaced by this package.

INSTALL
Upload the three files into the root of the GitHub repository:
dheeraj908805/saintgits-smartbus

Then the page URL will be:
https://dheeraj908805.github.io/saintgits-smartbus/stop.html?stop=saintgits-front

This URL is the QR target for the confirmed project installation point.
