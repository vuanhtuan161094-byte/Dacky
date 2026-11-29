# Action trace QA
dacky_audit.py exact committed Git blob c1d67fb294bad0e6d8bf94723431270278a77d3a was tested locally with --selftest and python -m py_compile on synthetic fixture (PASS). Real source lexical counts reproduced in connector-side analysis: 80 action names, 74 direct matches; six special route names manually traced in main.js. Not a full checkout execution, AST or functional test. Run from root:
    python tools/luna/final/dacky_audit.py --selftest
    python tools/luna/final/dacky_audit.py --query march
    python tools/luna/final/dacky_audit.py --limit 100
Existing three tools from earlier kit have not been executed on full checkout; run their smoke tests before using. No gameplay or workflow modified.
