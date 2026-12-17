# MangroLink

Open **index.html** directly in a modern browser. Keep the assets folder and the JavaScript and CSS files together. No install, network connection, server or API key is needed.

## Scope

This is a synthetic demonstration of the decision-support workflows proposed in manuscript V7. The aerial illustration is AI-generated. Its outlines, locations, pixel counts, observation dates, weekly checks, risk estimates and contributions are examples. They have no real-world coordinates or field validity. There is no satellite imagery service, trained model, computed TreeSHAP output, calibration or independently verified annual outcome. The manuscript's validation gate remains unmet.

The example origin is 15 June 2025 and the nominal endpoint is 15 June 2026. The intended target is separation of two fixed baseline-connected canopy anchors at a qualifying observation near the end of that year. A transient break would not establish endpoint separation. All actual outcomes remain unknown in this demo.

## Walkthrough

1. In **Map explorer**, simulate ML-001 to separate the central canopy. Restore, then try ML-004 to see the alternate connection that keeps the anchors linked. Green outlines show example canopy and the dashed line joins the selected anchors. The hatched region is the removed strip. Simulation changes neither the original forecast nor the inspection ranking.
2. Use markers, connecting strips or the panel arrows to change sites. Pan by dragging, zoom by wheel, pinch or double-click, and use the target and frame controls to focus or fit. With the map focused, use the arrow keys, +, − and Home. Tab to markers and press Enter or Space. Layers controls the illustration, outlines, anchors and IDs.
3. In **Priorities**, compare the top three under the priority and risk rankings. ML-005 displaces ML-002 when impact is considered. Change the inspection budget or ranking method to see how the selections differ. These comparisons make no claim about measured performance.
4. **Evidence log** shows four sample weekly visibility checks in May 2025 and a monthly count of clear weeks. The checks are separate from baseline assessment and annual forecasts. ML-006 goes to the verification queue because an anchor is unresolved. Select any site ID to inspect it on the map.
5. **Export CSV** downloads all sites on the map view, the current filtered evidence rows, or the eligible ranking with its method, inspection budget and inclusion flags. Exports label all records synthetic and leave unavailable scores blank.

## Calculations and checks

- The graph in `model.js` represents patches and strips with assigned counts of 10 m pixels. Polygon display coordinates are illustrative and do not determine area. Each strip is counted once.
- For the selected baseline component of N pixels, remove one strip. Sum nᵢ × nⱼ over ordered pairs of distinct surviving components with at least 45 pixels each. Divide by N × (N − 1). This index measures structural separation only.
- The illustrative annual risk starts at 40% plus the signed contributions in percentage points. Display thresholds are 35% and 65%. The priority score uses the unrounded product of risk as a fraction and structural impact. Uncertain cases are withheld from all four rankings.
- Run `node --test model.test.cjs` to check connectivity, area conservation, score arithmetic and candidate eligibility. No packages are required.

DM Sans is bundled under the SIL Open Font License in `assets/DM-Sans-LICENSE.txt`.
