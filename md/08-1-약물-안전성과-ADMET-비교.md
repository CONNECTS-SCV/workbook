# 8-1 · 작용기 변화와 ADMET 안전성 비교

## 개념 이해

신약 후보 분자가 표적 단백질에 아무리 강하게 결합해도, 사람 몸에 들어갔을 때 **심장 독성**을 일으키거나 원치 않는 장기에 쌓이면 의약품이 될 수 없습니다. 신약개발에서는 약물의 체내 거동과 독성을 통틀어 **ADMET**(흡수 Absorption · 분포 Distribution · 대사 Metabolism · 배설 Excretion · 독성 Toxicity)라고 부릅니다.

대표적인 교과서 사례가 항히스타민제 **Terfenadine**과 **Fexofenadine**(알레그라)입니다. 두 분자는 전체 골격이 똑같고 한쪽 끝의 **메틸기(`-CH₃`) 하나가 카복실기(`-COOH`)로 바뀐 것**만 다릅니다. 그런데 Terfenadine은 심장의 **hERG 칼륨 채널**을 막아 치명적인 부정맥을 일으켜 시장에서 퇴출된 반면, 체내 활성 대사체인 Fexofenadine은 hERG 위험이 크게 줄고 **뇌혈관장벽(BBB)**도 거의 통과하지 못해 "졸리지 않고 안전한 항히스타민제"로 자리 잡았습니다.

::: diagram admet-terf-fexo.jpg
Terfenadine과 Fexofenadine의 2D 골격 비교. 말단 메틸기(-CH3)가 카복실기(-COOH)로 바뀌면서 극성이 높아져 hERG 심장독성 위험과 뇌혈관장벽(BBB) 투과가 함께 낮아집니다.
참고문헌: Pratt et al., *Am. J. Cardiol.* 83(10), 1451–1454 (1999); Swanson et al., *Bioinformatics* 40(7), btae416 (2024).
:::

::: compare admet
동일한 2D 좌표로 정렬한 Terfenadine(회색)과 Fexofenadine(청록 하이라이트: -COOH)의 화학 구조입니다. 상단 버튼으로 2D 구조 비교와 3D Mol* 겹쳐 보기(RMSD 0.03 Å)를 전환하며 카복실기 하나의 차이를 확인해 보세요.
:::

## 준비물

비교 실험에 사용할 실제 의약품 6종의 **SMILES** 목록입니다. 아래 표를 CSV 파일(`admet_drug_pairs.csv`)로 저장해 한 번에 업로드합니다.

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

1. **ADMET-AI 일괄 실행**: Curieus에서 **ADMET-AI**를 열고, 위 6종이 담긴 `admet_drug_pairs.csv`를 업로드합니다(`smiles_column_name = smiles`).
2. **핵심 지표 뜻과 판단 기준 이해하기**: 결과 파일(`preds.csv`)에는 수십 개 열이 나오는데, 아래 6개 핵심 지표부터 먼저 읽습니다.

| 지표 | 무엇을 뜻하나 | 읽는 기준 (Curieus 기준) |
|---|---|---|
| **`logP`** | 기름(지질)에 녹는 정도(지용성) | 너무 크면(> 5) 물에 안 녹고 hERG·비특이 독성 위험이 커짐 |
| **`QED`** | 약물다움 종합 점수 (0–1) | **0.67 이상** 우수 · 0.5–0.67 보통 · 0.5 미만 주의 |
| **`hERG`** | 심장 칼륨 채널 차단 확률 (심장독성) | **0.3 이하 안전** · 0.3–0.5 주의 · **0.5 초과 고위험** |
| **`DILI`** | 약물 유발 간독성 확률 | **0.3 이하 안전** · 0.3–0.5 주의 · **0.5 초과 고위험** |
| **`ClinTox`** | 임상 독성 실패 확률 | **0.3 이하 안전** · 0.3–0.5 주의 · **0.5 초과 고위험** |
| **`BBB_Martins`** | 뇌혈관장벽(BBB) 투과 확률 | 뇌 질환 약물은 높아야 유리, 항히스타민제처럼 뇌 부작용(졸음)을 피해야 하면 **0.3 이하**가 유리 |

3. **Curieus 실행 결과 확인 및 대조**: 직접 실행한 `preds.csv`가 아래 기준 결과와 일치하는지 확인하면서 약물 쌍을 비교합니다.

| 약물 | 임상 배경 | logP | QED | hERG (↓) | DILI (↓) | ClinTox (↓) | BBB |
|---|---|---:|---:|---:|---:|---:|---:|
| **Terfenadine** | hERG 심장독성 퇴출 | 6.45 | 0.40 | **0.976** | 0.041 | 0.227 | **0.638** |
| **Fexofenadine** | 안전 대사체(알레그라) | 5.51 | 0.34 | **0.682** | 0.041 | 0.137 | **0.168** |
| **Cisapride** | hERG 심장독성 퇴출 | 3.36 | 0.44 | **0.973** | **0.505** | **0.668** | 0.909 |
| **Cetirizine** | 안전한 2세대 항히스타민 | 3.15 | **0.70** | 0.802 | 0.107 | 0.422 | 0.721 |
| **Troglitazone** | 간독성(DILI) 퇴출 | 4.37 | 0.72 | 0.599 | **0.915** | 0.113 | 0.748 |
| **Pioglitazone** | 동일 계열 안전 당뇨약 | 3.16 | **0.83** | **0.214** | **0.938** | 0.304 | 0.921 |

::: callout warn | ADMET 모델의 한계: 유사 골격 오탐 (False Positive)
실제 실행해 보면 같은 티아졸리딘디온 계열인 **Troglitazone(0.915)**과 **Pioglitazone(0.938)** 모두 DILI 위험이 매우 높게 나옵니다. 딥러닝 ADMET 모델은 구조 골격 패턴에 민감해서, 비슷한 계열의 안전한 약물에도 보수적으로 높은 독성 확률을 줄 수 있습니다. 따라서 ADMET 점수는 **절대적인 합격·불합격 판정이 아니라 우선순위와 위험 신호를 잡는 스크리닝 도구**로 써야 합니다.
:::

### 결과 지표 읽는 법 (ADMET-AI 기준)

| 지표 | 의미 | 읽는 기준 |
|---|---|---|
| **logP** | 지용성(기름에 녹는 정도) | 너무 높으면(> 5) 용해도가 떨어지고 hERG·비특이 결합 위험 증가 |
| **QED** | 약물 유사성 종합 점수 (0–1) | **0.67 이상** 우수 · 0.5–0.67 보통 · 0.5 미만 주의 |
| **hERG** | 심장 칼륨 채널 억제(부정맥·심장독성) 확률 (0–1) | **0.3 이하 안전** · 0.3–0.5 주의 · **0.5 초과 고위험** |
| **DILI** | 약물 유발 간독성(Drug-Induced Liver Injury) 확률 (0–1) | **0.3 이하 안전** · 0.3–0.5 주의 · **0.5 초과 고위험** |
| **ClinTox** | 임상시험 독성 탈락 확률 (0–1) | **0.3 이하 안전** · **0.5 초과 고위험** |
| **BBB_Martins** | 뇌혈관장벽(Blood-Brain Barrier) 투과 확률 (0–1) | 뇌 질환 약은 **0.7 이상** 유리 · 항히스타민제처럼 말초 약은 **0.3 이하**여야 졸음 부작용 감소 |

<details class="result-preview" markdown="1">
<summary>예시 실행 결과 미리보기 — Curieus ADMET-AI 실측값 (6종 비교표)</summary>

**파이프라인 연결**: `admet_drug_pairs.csv` 업로드 → `ADMET-AI` (`inputType=file`, `smiles_column_name=smiles`) → `preds.csv`

| 약물 | 임상 배경 | logP | QED | hERG (↓) | DILI (↓) | ClinTox (↓) | BBB |
|---|---|---:|---:|---:|---:|---:|---:|
| **Terfenadine** | hERG 심장독성 퇴출 | 6.45 | 0.40 | **0.976** | 0.041 | 0.227 | **0.638** |
| **Fexofenadine** | 안전 대사체 (알레그라) | 5.51 | 0.34 | **0.682 (↓0.29)** | 0.041 | 0.137 | **0.168 (↓0.47)** |
| **Cisapride** | hERG 심장독성 퇴출 | 3.36 | 0.44 | **0.973** | **0.505** | **0.668** | 0.909 |
| **Cetirizine** | 안전 2세대 항히스타민 | 3.15 | **0.70** | 0.802 | 0.107 | 0.422 | 0.721 |
| **Troglitazone** | 간독성(DILI) 퇴출 | 4.37 | 0.72 | 0.599 | **0.915** | 0.113 | 0.748 |
| **Pioglitazone** | 안전 당뇨약 | 3.16 | **0.83** | **0.214** | **0.938\*** | 0.304 | 0.921 |

*\*Pioglitazone은 실제 임상에서 안전하게 쓰인 약물이지만 Troglitazone과 골격이 유사해 모델이 DILI를 높게 예측(오탐 사례).*

</details>

## 정리하기

1. **작용기 하나의 효과**: Terfenadine에 카복실기(`-COOH`)가 하나 추가되면서 `logP`, `hERG`, `BBB_Martins`가 각각 어떻게 변했나요? Fexofenadine이 "졸리지 않는 항히스타민제"가 된 이유를 `BBB_Martins` 수치(`0.638 → 0.168`)로 설명해 보세요.
2. **종합 리스크 판단**: 6종 중 `hERG`, `DILI`, `ClinTox` 세 지표가 모두 0.5를 넘어 가장 위험 신호가 뚜렷한 약물은 무엇인가요?
3. **모델 결과 비판적 읽기**: `Pioglitazone`의 `hERG(0.214)`와 `QED(0.825)`는 우수한데 `DILI(0.938)`만 높게 나온 이유를 바탕으로, AI 독성 예측 결과를 신약개발 현장에서 어떻게 해석해야 할지 정리해 봅니다.
