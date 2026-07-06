# Example Git Diff

Paste this diff into the review form during a demo.

```diff
diff --git a/backend/app/services/metrics.py b/backend/app/services/metrics.py
index 1a2b3c4..5d6e7f8 100644
--- a/backend/app/services/metrics.py
+++ b/backend/app/services/metrics.py
@@ -1,6 +1,10 @@
 def calculate_success_rate(successful_checks: int, total_checks: int) -> float:
-    if total_checks == 0:
-        return 0.0
-
     return successful_checks / total_checks
+
+
+def format_success_rate(successful_checks: int, total_checks: int) -> str:
+    rate = calculate_success_rate(successful_checks, total_checks)
+    return f"{rate * 100:.1f}%"
```

The obvious issue is that the guard for `total_checks == 0` was removed, so a
zero-check input can now raise a division-by-zero error.
