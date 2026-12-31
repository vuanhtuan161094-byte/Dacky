# Artifact acquisition closure — 2026-12-31
Baseline 9a01e0b382894bcdc06f1420c8b4b6859ad8b217, CI52888141034 functional-audit PASS. Log: 151 mapped, 86 market quotes, 18 earned quotes, 57 neither (10 overlap), 897 supported evolution nodes and 9 HOLD. Quotes are not earned reachability.
## Confirmed missing consumers
51 exact exclusive artifact targets have an existing paid D08 chest offer (47 or 52 vouchers, highest owned hero level 10, market built, per-offer/day 1, global/day 10). Exact source chest -> artifact IDs:
- 4956 -> 5040
- 4957 -> 5041
- 4962 -> 5050
- 6323 -> 5051
- 6324 -> 5058
- 6327 -> 5061
- 6360 -> 5100
- 6376 -> 5110
- 6386 -> 5111
- 6387 -> 5112
- 6401 -> 5113
- 6443 -> 5115
- 6444 -> 5116
- 6445 -> 5117
- 6446 -> 5118
- 6447 -> 5119
- 6448 -> 5120
- 6449 -> 5121
- 6450 -> 5122
- 6451 -> 5123
- 6452 -> 5124
- 6453 -> 5125
- 6454 -> 5126
- 6543 -> 8722
- 6555 -> 6553
- 6556 -> 6554
- 6574 -> 8735
- 6584 -> 8769
- 8856 -> 8821
- 8857 -> 8822
- 8858 -> 8823
- 8859 -> 8824
- 8860 -> 8825
- 8861 -> 8826
- 8863 -> 8828
- 8864 -> 8829
- 8865 -> 8830
- 8866 -> 8831
- 8867 -> 8832
- 8868 -> 8833
- 8869 -> 8834
- 8870 -> 8835
- 8871 -> 8836
- 8872 -> 8837
- 8873 -> 8838
- 8874 -> 8839
- 8875 -> 8840
- 8876 -> 8841
- 9036 -> 9035
- 9038 -> 9037
- 9040 -> 9039
6574, 8858, 8867 duplicate identical reward rows; native one-selection yields one artifact, no new probability. Preserve owner link (not a grant on recruitment), level, occupation and copy semantics.
6634 existing 122-voucher offer, highest owned hero level 35, exact all-rewards pack: 8931×20, 6284×1, 6328×1, 6610–6614×30 each. Nested 6328 -> 5062. Native opening and bag transaction retained.
## Other five
6345 -> 6346/6349/6352/6355 -> 6348/6351/6354/6357 -> 5063–5066. Existing quest 71012 reward condition 21007 requires four 6344. Source random parent has duplicate rows and no exact probabilities; do not enable paid parent by assumption. 8901 <- 6593; quest 71117 reward condition 22138 (4706×15,6592×1 and source item-use 6587), source alternatives 8935 (BCS floor 4), 8936 (floor 5), 8938. Quest 85004 reward 8935, 85005 reward 8936, 58075 reward 8938. Group weights not individual probabilities. Do not change combat settlement or add grants without exact mapping. Quest 71001 reward condition 20893 gives 6328. Source quest rows prove reward identity, not complete legal runtime reachability. No direct artifact reward rows in legacy quest item-reward scan; chest rewards exist. Source and runtime catalogs unchanged. Preserve 95604 and nine evolution HOLD nodes, economy, Save v4, R4.2 and R2.
