## Independent QA and repair

When the user requests a QA and repair pass, have `travel_site_qa` reproduce the affected flows on the current revision. Send its observed defects, reproduction steps and expected results to `travel_site_repair`. After a repair, give the QA agent the updated revision or preview URL. Repeat for findings in scope. Finish when the independent rerun passes, or record the specific external dependency that blocks further verification.

Keep release actions within the user's authorization. Use a local or preview environment for writes during tests. Record which flows used simulated data, an external provider page or a live API response.
