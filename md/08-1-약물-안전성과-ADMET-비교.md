# 8-1 · 작용기 변화와 ADMET 안전성 비교

## 개념 이해

신약 후보 분자가 표적 단백질에 아무리 강하게 결합해도, 사람 몸에 들어갔을 때 **심장 독성**을 일으키거나 원치 않는 장기에 쌓이면 의약품이 될 수 없습니다. 신약개발에서는 약물의 체내 거동과 독성을 통틀어 **ADMET**(흡수 Absorption · 분포 Distribution · 대사 Metabolism · 배설 Excretion · 독성 Toxicity)라고 부릅니다.

대표적인 교과서 사례가 항히스타민제 **Terfenadine**과 **Fexofenadine**(알레그라)입니다. 두 분자는 전체 골격이 똑같고 한쪽 끝의 **메틸기(`-CH₃`) 하나가 카복실기(`-COOH`)로 바뀐 것**만 다릅니다. 그런데 Terfenadine은 심장의 **hERG 칼륨 채널**을 막아 치명적인 부정맥을 일으켜 시장에서 퇴출된 반면, 체내 활성 대사체인 Fexofenadine은 hERG 위험이 크게 줄고 **뇌혈관장벽(BBB)**도 거의 통과하지 못해 "졸리지 않고 안전한 항히스타민제"로 자리 잡았습니다.

::: compare admet
동일한 2D 좌표로 정렬한 Terfenadine(회색)과 Fexofenadine(청록 하이라이트: `-COOH`)의 화학 구조입니다. 말단 메틸기(`-CH₃`)가 카복실기(`-COOH`)로 바뀌면서 극성이 높아져 hERG 심장독성 위험과 뇌혈관장벽(BBB) 투과가 함께 낮아집니다. 상단 버튼으로 2D 구조 비교와 3D Mol* 겹쳐 보기(RMSD 0.03 Å)를 전환해 보세요. (참고: Pratt et al., *Am. J. Cardiol.* 83(10), 1451–1454, 1999; Swanson et al., *Bioinformatics* 40(7), btae416, 2024)
:::

## 준비물

비교 실험에 사용할 실제 의약품 6종의 **SMILES** 목록입니다. 아래 CSV 내용을 복사해 `admet_drug_pairs.csv` 파일로 저장한 뒤 한 번에 업로드합니다.

```csv
name,smiles
Terfenadine,CC(C)(C)C1=CC=C(C=C1)C(CCCN2CCC(CC2)C(C3=CC=CC=C3)(C4=CC=CC=C4)O)O
Fexofenadine,CC(C)(C1=CC=C(C=C1)C(CCCN2CCC(CC2)C(C3=CC=CC=C3)(C4=CC=CC=C4)O)O)C(=O)O
Cisapride,COC1CN(CCC1NC(=O)C2=CC(=C(C=C2OC)N)Cl)CCCOC3=CC=C(C=C3)F
Cetirizine,C1CN(CCN1CCOCC(=O)O)C(C2=CC=CC=C2)C3=CC=C(C=C3)Cl
Troglitazone,CC1=C(C2=C(CCC(O2)(C)COC3=CC=C(C=C3)CC4C(=O)NC(=O)S4)C(=C1O)C)C
Pioglitazone,CCC1=CN=C(C=C1)CCOC2=CC=C(C=C2)CC3C(=O)NC(=O)S3
```

| 약물 쌍 | 비교 목적 | 실제 임상 배경 |
|---|---|---|
| **Terfenadine** vs **Fexofenadine** | hERG · BBB 변화 | 심장독성 퇴출 vs 안전한 활성 대사체(알레그라) |
| **Cisapride** vs **Cetirizine** | 다중 독성 경보 비교 | hERG 퇴출 위장관약 vs 안전한 2세대 항히스타민제 |
| **Troglitazone** vs **Pioglitazone** | AI 모델의 오탐 한계 확인 | 간독성(DILI) 퇴출 vs 같은 계열의 안전한 당뇨약 |

## 실습하기

1. **ADMET-AI 일괄 실행**: Curieus에서 **ADMET-AI**를 열고, 위 6종이 담긴 `admet_drug_pairs.csv`를 업로드(`smiles_column_name = smiles`)해 실행합니다.
2. **Terfenadine vs Fexofenadine 비교**: 결과 `preds.csv`에서 두 약물의 `logP`, `hERG`, `BBB_Martins`, `ClinTox`가 어떻게 달라졌는지 비교합니다.
3. **퇴출 약물과 안전 약물 대조**: `Cisapride`의 다중 독성 신호(`hERG`, `DILI`, `ClinTox`)를 확인하고, `Troglitazone`과 `Pioglitazone`의 `DILI` 점수를 비교해 모델의 오탐 한계도 함께 살펴봅니다.

### 결과 지표 읽는 법 (ADMET-AI 기준)

| 지표 | 의미 | 읽는 기준 |
|---|---|---|
| `logP` | 지용성 (기름에 녹는 정도) | 너무 크면(> 5) 용해도 저하 · hERG 위험 증가 |
| `QED` | 약물 유사성 종합 점수 (0–1) | **0.67 이상** 우수 · 0.5 미만 주의 |
| `hERG` | 심장 칼륨 채널 억제(심장독성) 확률 | **0.3 이하 안전** · 0.3–0.5 주의 · **0.5 초과 고위험** |
| `DILI` | 약물 유발 간독성 확률 | **0.3 이하 안전** · 0.3–0.5 주의 · **0.5 초과 고위험** |
| `ClinTox` | 임상 독성 실패 확률 | **0.3 이하 안전** · **0.5 초과 고위험** |
| `BBB_Martins` | 뇌혈관장벽(BBB) 투과 확률 | 뇌 질환 약은 **0.7 이상** · 말초 약(항히스타민)은 **0.3 이하** 유리 |

<details class="result-preview" markdown="1">
<summary>예시 실행 결과 미리보기 — Curieus ADMET-AI 실측값 (6종 비교표)</summary>

**파이프라인**: `admet_drug_pairs.csv` 업로드 → `ADMET-AI` (`inputType=file`, `smiles_column_name=smiles`) → `preds.csv`

<div class="score-legend">
<span>색상 기준 (Curieus ADMET-AI):</span>
<span class="m-good">안전 / 우수</span> (독성 ≤ 0.3 · QED ≥ 0.67 · 말초약 BBB ≤ 0.3)
<span class="m-warn">주의</span> (독성 0.3–0.5)
<span class="m-bad">고위험</span> (독성 &gt; 0.5)
</div>

| 약물 | 임상 배경 | logP | QED (↑) | hERG (↓) | DILI (↓) | ClinTox (↓) | BBB |
|---|---|---:|---:|---:|---:|---:|---:|
| **Terfenadine** | hERG 퇴출 | 6.45 | 0.40 | <span class="m-bad">0.976</span> | <span class="m-good">0.041</span> | <span class="m-good">0.227</span> | <span class="m-warn">0.638</span> |
| **Fexofenadine** | 안전 대사체 | 5.51 | 0.34 | <span class="m-bad">0.682</span> | <span class="m-good">0.041</span> | <span class="m-good">0.137</span> | <span class="m-good">0.168</span> |
| **Cisapride** | hERG 퇴출 | 3.36 | 0.44 | <span class="m-bad">0.973</span> | <span class="m-bad">0.505</span> | <span class="m-bad">0.668</span> | 0.909 |
| **Cetirizine** | 안전 2세대 | 3.15 | <span class="m-good">0.70</span> | <span class="m-bad">0.802</span> | <span class="m-good">0.107</span> | <span class="m-warn">0.422</span> | <span class="m-warn">0.721</span> |
| **Troglitazone** | DILI 퇴출 | 4.37 | <span class="m-good">0.72</span> | <span class="m-bad">0.599</span> | <span class="m-bad">0.915</span> | <span class="m-good">0.113</span> | 0.748 |
| **Pioglitazone** | 안전 당뇨약 | 3.16 | <span class="m-good">0.83</span> | <span class="m-good">0.214</span> | <span class="m-bad">0.938*</span> | <span class="m-warn">0.304</span> | 0.921 |

*\*Pioglitazone은 실제 임상에서 안전한 약물이지만 Troglitazone과 골격이 유사해 모델이 DILI를 높게 예측(오탐 사례). Fexofenadine(`hERG 0.682`)·Cetirizine(`hERG 0.802`)처럼 동일 계열 비교에서는 절대 확률보다 **상대적 감소 폭(`0.976 → 0.682`)과 승인약물 백분위(DrugBank percentile)**를 함께 보는 것이 핵심입니다. BBB 색 배지는 졸음 부작용이 핵심인 항히스타민제 3종에 적용했습니다.*

</details>

### 인터랙티브 ADMET-AI 탐색기로 깊이 살펴보기

아래 탐색기에는 위 6종 약물의 **Curieus ADMET-AI 실측 전체 결과(99개 지표 · DrugBank 승인약물 백분위 포함)**가 미리 로드되어 있습니다. 좌측 목록에서 임의의 두 약물을 `A`·`B`로 지정해 **Lipinski 적정 범위, 종합 레이더, 2D 트레이드오프 맵(`BBB×hERG`, `HIA×BBB`, `LogD×용해도`, `BOILED-Egg`), 임상/Tox21 독성 시프트, CYP450 대사·클리어런스**를 직접 비교하거나, 본인이 Curieus에서 내려받은 **`preds.csv`를 업로드**해 바로 시각화해 볼 수 있습니다.

::: admet-explorer
실습 6종 약물의 Curieus ADMET-AI 실측 프로파일 탐색기. 상단 토글로 말초/중추 약물 기준과 승인약물 백분위·예측값을 전환하고, `CSV 불러오기`로 직접 실행한 `preds.csv`도 확인할 수 있습니다.
:::

::: callout warn | ADMET 모델의 한계: 유사 골격 오탐 (False Positive)
실제 실행해 보면 같은 티아졸리딘디온 계열인 **Troglitazone(0.915)**과 **Pioglitazone(0.938)** 모두 DILI 위험이 매우 높게 나옵니다. 딥러닝 ADMET 모델은 구조 골격 패턴에 민감해서 비슷한 계열의 안전한 약물에도 보수적으로 높은 독성 확률을 줄 수 있으므로, 절대 합격·불합격 기준이 아니라 우선순위 스크리닝 도구로 써야 합니다.
:::

## 정리하기

1. **작용기 하나의 효과**: Terfenadine에 카복실기(`-COOH`)가 하나 추가되면서 `logP`, `hERG`, `BBB_Martins`가 각각 어떻게 변했나요? Fexofenadine이 "졸리지 않는 항히스타민제"가 된 이유를 `BBB_Martins` 수치(`0.638 → 0.168`)로 설명해 보세요.
2. **종합 리스크 판단**: 6종 중 `hERG`, `DILI`, `ClinTox` 세 지표가 모두 0.5를 넘어 가장 위험 신호가 뚜렷한 약물은 무엇인가요?
3. **모델 결과 비판적 읽기**: `Pioglitazone`의 `hERG(0.214)`와 `QED(0.83)`는 우수한데 `DILI(0.938)`만 높게 나온 이유를 바탕으로, AI 독성 예측 결과를 신약개발 현장에서 어떻게 해석해야 할지 정리해 봅니다.
