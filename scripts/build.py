"""Validate the published counts and rebuild the offline dashboard and report."""
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
with (root / "data/transfers.csv").open(encoding="utf-8-sig") as file:
    reader = csv.reader(file)
    _, total_label, *reasons = next(reader)
    rows = [[name, *map(int, counts)] for name, *counts in reader]
assert len(set(row[0] for row in rows)) == len(rows) == 18
for name, total, *counts in rows:
    assert total == sum(counts) and min(counts) >= 0, name
totals = [sum(column) for column in zip(*(row[1:] for row in rows))]
# Published national row, NEDIS 2024, printed page 252.
assert totals == [73603, 8879, 1657, 11316, 19615, 4210, 1995, 16777, 4939, 4215]
records = [["전국", *totals], *rows]
payload = "const reasons = " + json.dumps(reasons, ensure_ascii=False)
payload += ";\nconst records = " + json.dumps(records, ensure_ascii=False) + ";\n"
(root / "data/chart.js").write_text(payload, encoding="utf-8")
report = """# 2024년 응급환자 전원 사유 분석

## 전국

센터급 이상 응급의료기관 181곳에서 집계한 전원은 73,603건이었다. 전문 응급의료 필요가 19,615건(26.6%)으로 가장 많았고, 환자·보호자 사정 16,777건(22.8%), 응급수술·처치 불가 11,316건(15.4%), 병실 부족 8,879건(12.1%) 순이었다.

## 거주지역별 차이

충남 거주자의 전원 4,379건 중 전문 응급의료 필요는 2,756건(62.9%)이었다. 서울 거주자의 전원 14,995건 중 같은 사유는 868건(5.8%)이었고 병실 부족은 3,573건(23.8%)이었다. 동일한 전원이라도 지역별로 사유 구성이 달랐다.

| 환자 거주지 | 전원 소계 | 가장 많은 사유 | 건수 | 해당 지역 전원 중 비율 |
|---|---:|---|---:|---:|
"""
for name, total, *counts in records:
    idx = counts.index(max(counts))
    report += f"| {name} | {total:,} | {reasons[idx]} | {counts[idx]:,} | {counts[idx]/total:.1%} |\n"
report += """
## 범위와 해석

전국 집계에는 거주지역 미상 1,694건이 포함된다. 진료 외 방문은 제외한다. 원표는 지역 행의 각 사유에 열 백분율을 싣고 있어, 여기서는 각 건수를 그 지역의 전원 소계로 나누어 지역 내 구성비를 구했다. 환자 거주지와 전원을 보낸 병원의 위치는 다를 수 있으며 지역별 차이에는 환자 중증도와 기관 구성 등이 영향을 줄 수 있다. 이 집계자료만으로 특정 병원의 수용 거절이나 간호인력 부족을 판단할 수 없다.

[국립중앙의료원 중앙응급의료센터, 2024 NEDIS 통계연보, 인쇄면 252쪽](https://e-medis.nemc.or.kr/portal/bbs/COMPOSE/downloadAttachFile.do?bbsCd=STATS2&fileSeq=262&seq=196) · [분석용 CSV](../data/transfers.csv)
"""
(root / "reports/analysis.md").write_text(report, encoding="utf-8")
