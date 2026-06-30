import axios from 'axios';

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

const SYSTEM_PROMPT = `你是一位頂尖的策略管理顧問和商業分析師，擁有多年麥肯錫、BCG顧問經驗，精通以下策略管理框架：
- PESTEL 總體環境分析
- Porter's Five Forces 五力分析
- SWOT 分析及交叉策略
- 商業模式畫布 (Business Model Canvas)
- 價值鏈分析 (Value Chain Analysis)
- Porter 三大競爭策略理論
- 資源基礎觀點 (Resource-Based View, VRIO)
- 核心競能理論 (Core Competencies)

請以繁體中文進行深入、專業且具體的分析，並提供可執行的策略建議。
請務必以有效的 JSON 格式回傳所有分析結果，不要包含任何 JSON 以外的文字。`;

const buildAnalysisPrompt = (company) => `請對以下公司進行全面的策略管理分析：

公司：${company}

請以下列 JSON 格式回傳完整策略分析報告（所有內容使用繁體中文，分析需深入且具體）：

{
  "company": {
    "name": "公司正式名稱",
    "industry": "所屬產業",
    "founded": "成立年份",
    "headquarters": "總部所在地",
    "employees": "員工規模（如：10萬人以上）",
    "revenue": "年營收規模（如：3000億新台幣）",
    "overview": "公司完整概述，包括歷史、發展歷程、核心業務（至少200字）",
    "businessModel": "核心商業模式描述",
    "keyProducts": ["主要產品或服務1", "主要產品或服務2", "主要產品或服務3", "主要產品或服務4"],
    "markets": ["主要市場1", "主要市場2", "主要市場3"],
    "recentDevelopments": "近期重要發展、併購、轉型或重大事件（至少100字）"
  },
  "pestel": {
    "political": {
      "factors": ["具體政治因素1", "具體政治因素2", "具體政治因素3", "具體政治因素4"],
      "impact": "HIGH",
      "opportunities": ["政治帶來的具體機會1", "機會2"],
      "threats": ["政治帶來的具體威脅1", "威脅2"],
      "summary": "政治環境對該公司影響的深入分析（至少80字）"
    },
    "economic": {
      "factors": ["具體經濟因素1", "因素2", "因素3", "因素4"],
      "impact": "HIGH",
      "opportunities": ["經濟機會1", "機會2"],
      "threats": ["經濟威脅1", "威脅2"],
      "summary": "經濟環境深入分析（至少80字）"
    },
    "social": {
      "factors": ["社會文化因素1", "因素2", "因素3"],
      "impact": "MEDIUM",
      "opportunities": ["社會機會1", "機會2"],
      "threats": ["社會威脅1"],
      "summary": "社會文化環境深入分析（至少80字）"
    },
    "technological": {
      "factors": ["科技因素1", "因素2", "因素3", "因素4"],
      "impact": "HIGH",
      "opportunities": ["科技機會1", "機會2", "機會3"],
      "threats": ["科技威脅1", "威脅2"],
      "summary": "科技環境深入分析（至少80字）"
    },
    "environmental": {
      "factors": ["環境永續因素1", "因素2", "因素3"],
      "impact": "MEDIUM",
      "opportunities": ["環境機會1", "機會2"],
      "threats": ["環境威脅1"],
      "summary": "環境永續因素深入分析（至少80字）"
    },
    "legal": {
      "factors": ["法律法規因素1", "因素2", "因素3"],
      "impact": "MEDIUM",
      "opportunities": ["法律機會1"],
      "threats": ["法律威脅1", "威脅2"],
      "summary": "法律環境深入分析（至少80字）"
    },
    "overallAssessment": "整體外部環境評估與關鍵洞察（至少150字）"
  },
  "portersFiveForces": {
    "competitiveRivalry": {
      "score": 8,
      "level": "HIGH",
      "factors": ["競爭強度因素1", "因素2", "因素3"],
      "keyCompetitors": ["主要競爭者1", "競爭者2", "競爭者3"],
      "summary": "同業競爭態勢深入分析（至少80字）"
    },
    "threatOfNewEntrants": {
      "score": 4,
      "level": "LOW",
      "barriers": ["進入障礙1", "障礙2", "障礙3"],
      "risks": ["潛在新進者威脅1"],
      "summary": "新進者威脅深入分析（至少80字）"
    },
    "bargainingPowerOfBuyers": {
      "score": 6,
      "level": "MEDIUM",
      "factors": ["買方議價因素1", "因素2", "因素3"],
      "summary": "買方議價力深入分析（至少80字）"
    },
    "bargainingPowerOfSuppliers": {
      "score": 5,
      "level": "MEDIUM",
      "factors": ["供應商議價因素1", "因素2"],
      "summary": "供應商議價力深入分析（至少80字）"
    },
    "threatOfSubstitutes": {
      "score": 5,
      "level": "MEDIUM",
      "substitutes": ["替代品或替代服務1", "替代品2"],
      "summary": "替代品威脅深入分析（至少80字）"
    },
    "industryAttractiveness": "MEDIUM",
    "overallAnalysis": "整體產業結構分析與策略意涵（至少150字）"
  },
  "swot": {
    "strengths": [
      {"item": "核心優勢標題", "detail": "具體說明此優勢如何產生競爭優勢（至少30字）"},
      {"item": "優勢2", "detail": "具體說明"},
      {"item": "優勢3", "detail": "具體說明"},
      {"item": "優勢4", "detail": "具體說明"},
      {"item": "優勢5", "detail": "具體說明"}
    ],
    "weaknesses": [
      {"item": "核心劣勢標題", "detail": "具體說明此劣勢如何影響競爭力（至少30字）"},
      {"item": "劣勢2", "detail": "具體說明"},
      {"item": "劣勢3", "detail": "具體說明"},
      {"item": "劣勢4", "detail": "具體說明"}
    ],
    "opportunities": [
      {"item": "核心機會標題", "detail": "具體說明此機會的市場潛力（至少30字）"},
      {"item": "機會2", "detail": "具體說明"},
      {"item": "機會3", "detail": "具體說明"},
      {"item": "機會4", "detail": "具體說明"}
    ],
    "threats": [
      {"item": "核心威脅標題", "detail": "具體說明此威脅的影響程度（至少30字）"},
      {"item": "威脅2", "detail": "具體說明"},
      {"item": "威脅3", "detail": "具體說明"},
      {"item": "威脅4", "detail": "具體說明"}
    ],
    "soStrategies": ["SO策略（利用優勢把握機會）：具體策略1", "SO策略2"],
    "stStrategies": ["ST策略（利用優勢規避威脅）：具體策略1", "ST策略2"],
    "woStrategies": ["WO策略（克服劣勢把握機會）：具體策略1", "WO策略2"],
    "wtStrategies": ["WT策略（減少劣勢規避威脅）：具體策略1"]
  },
  "businessModelCanvas": {
    "customerSegments": ["客戶群體1（詳細描述）", "客戶群體2", "客戶群體3"],
    "valuePropositions": ["核心價值主張1（詳細描述）", "價值主張2", "價值主張3"],
    "channels": ["銷售/接觸通路1", "通路2", "通路3"],
    "customerRelationships": ["客戶關係類型1（詳細描述）", "關係類型2"],
    "revenueStreams": ["收入來源1（說明如何獲利）", "收入來源2", "收入來源3"],
    "keyResources": ["關鍵資源1（說明重要性）", "關鍵資源2", "關鍵資源3", "關鍵資源4"],
    "keyActivities": ["關鍵活動1（說明重要性）", "關鍵活動2", "關鍵活動3"],
    "keyPartnerships": ["關鍵合作夥伴1（說明夥伴關係）", "夥伴2", "夥伴3"],
    "costStructure": ["主要成本項目1（說明占比）", "成本項目2", "成本項目3"]
  },
  "valueChain": {
    "primaryActivities": {
      "inboundLogistics": {
        "description": "進料後勤現況描述",
        "strengths": ["優勢1", "優勢2"],
        "improvements": ["改善建議1"]
      },
      "operations": {
        "description": "核心營運活動描述",
        "strengths": ["優勢1", "優勢2"],
        "improvements": ["改善建議1"]
      },
      "outboundLogistics": {
        "description": "出料後勤配送描述",
        "strengths": ["優勢1"],
        "improvements": ["改善建議1"]
      },
      "marketingAndSales": {
        "description": "行銷與銷售活動描述",
        "strengths": ["優勢1", "優勢2"],
        "improvements": ["改善建議1"]
      },
      "service": {
        "description": "售後服務描述",
        "strengths": ["優勢1"],
        "improvements": ["改善建議1"]
      }
    },
    "supportActivities": {
      "firmInfrastructure": {
        "description": "企業基礎建設（管理、財務、法務等）",
        "assessment": "對競爭優勢的貢獻評估"
      },
      "humanResourceManagement": {
        "description": "人力資源管理策略",
        "assessment": "對競爭優勢的貢獻評估"
      },
      "technologyDevelopment": {
        "description": "技術研發與創新",
        "assessment": "對競爭優勢的貢獻評估"
      },
      "procurement": {
        "description": "採購與供應鏈管理",
        "assessment": "對競爭優勢的貢獻評估"
      }
    },
    "valueCreationSummary": "整體價值創造分析與競爭優勢來源（至少150字）"
  },
  "competitivePositioning": {
    "currentStrategy": "DIFFERENTIATION",
    "porterMatrix": {
      "competitiveAdvantage": "DIFFERENTIATION",
      "competitiveScope": "BROAD",
      "explanation": "詳細解釋目前競爭策略定位（至少100字）"
    },
    "coreCompetencies": ["核心能力1（詳細說明）", "核心能力2", "核心能力3", "核心能力4"],
    "sustainableAdvantages": ["持續競爭優勢1（說明難以模仿的原因）", "持續競爭優勢2"],
    "vrioAnalysis": {
      "valuable": ["有價值的資源或能力1", "2"],
      "rare": ["稀有的資源或能力1", "2"],
      "inimitable": ["難以模仿的資源1", "2"],
      "organized": ["有效組織運用的資源1", "2"]
    },
    "recommendedStrategy": "建議的策略方向（至少100字）",
    "rationale": "策略建議的詳細理由與執行建議（至少150字）"
  },
  "strategicRecommendations": {
    "executiveSummary": "執行摘要：整體策略洞察與建議方向（至少300字）",
    "shortTerm": [
      {
        "priority": "HIGH",
        "action": "短期具體行動方案1",
        "rationale": "為何此為優先行動",
        "expectedOutcome": "預期成果與效益",
        "timeline": "0-6個月"
      },
      {
        "priority": "HIGH",
        "action": "短期具體行動方案2",
        "rationale": "為何此為優先行動",
        "expectedOutcome": "預期成果與效益",
        "timeline": "6-12個月"
      }
    ],
    "mediumTerm": [
      {
        "priority": "HIGH",
        "action": "中期具體行動方案1",
        "rationale": "策略理由",
        "expectedOutcome": "預期成果",
        "timeline": "1-2年"
      },
      {
        "priority": "MEDIUM",
        "action": "中期具體行動方案2",
        "rationale": "策略理由",
        "expectedOutcome": "預期成果",
        "timeline": "2-3年"
      }
    ],
    "longTerm": [
      {
        "priority": "HIGH",
        "action": "長期策略方向1",
        "rationale": "策略理由",
        "expectedOutcome": "預期成果",
        "timeline": "3-5年"
      },
      {
        "priority": "MEDIUM",
        "action": "長期策略方向2",
        "rationale": "策略理由",
        "expectedOutcome": "預期成果",
        "timeline": "3-5年"
      }
    ],
    "keyRisks": [
      {
        "risk": "主要風險1",
        "probability": "HIGH",
        "impact": "HIGH",
        "mitigation": "具體風險緩解措施"
      },
      {
        "risk": "主要風險2",
        "probability": "MEDIUM",
        "impact": "HIGH",
        "mitigation": "具體風險緩解措施"
      }
    ],
    "successMetrics": ["關鍵績效指標1（KPI）", "KPI2", "KPI3", "KPI4"],
    "investmentPriorities": ["優先投資領域1（說明理由）", "優先投資領域2", "優先投資領域3"]
  }
}`;

export const analyzeCompany = async (company, apiKey) => {
  const response = await axios.post(ANTHROPIC_API_URL, {
    model: 'claude-sonnet-4-6',
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildAnalysisPrompt(company) }],
  }, {
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    timeout: 180000,
  });

  const text = response.data.content[0].text;
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('AI回應格式錯誤，無法解析分析結果');
  return JSON.parse(jsonMatch[0]);
};
