import type { Algorithm } from "../types";

export const evolutionaryAlgorithms: Algorithm[] = [
{
  "id": "differential-evolution",
  "name": "差分进化",
  "nameEn": "Differential Evolution",
  "summary": "用两个个体的差向量去扰动第三个，再按维与目标个体交叉，差的子代直接丢掉。",
  "family": "进化计算",
  "tasks": [
    "continuous",
    "constrained",
    "large",
    "feature"
  ],
  "libraries": [
    "SciPy differential_evolution",
    "纯 NumPy"
  ],
  "aliases": [
    "差分进化",
    "DE",
    "DE/rand/1/bin"
  ],
  "principle": [
    {
      "title": "差向量就是步长",
      "paragraphs": [
        "种群里随机取三个互不相同的个体 a、b、c。变异向量是 $v = a + F(b-c)$。F 通常在 0.4 到 0.9。差向量在种群散开时很长，收拢时自动变短，所以步长跟着搜索阶段走，不必另设一个退火表。",
        "这是 DE/rand/1。DE/best/1 把 a 换成当前最好，收敛更快，也更容易早熟。DE/current-to-best/1 把当前个体往最好拉一段，再加上一个差向量，SHADE 用的就是这一支。"
      ],
      "formula": {
        "tex": "v = x_{r_1} + F\\,(x_{r_2}-x_{r_3})",
        "caption": "三个下标与当前个体都不同。F 是缩放因子，不是学习率。"
      }
    },
    {
      "title": "二项式交叉和一对一替换",
      "paragraphs": [
        "试验向量 u 的每一维以概率 CR 取自 v，否则留着当前个体 x。至少强制一维来自 v，否则 u 可能原样等于 x，这一代等于没变。CR 接近 1 时搜索偏坐标旋转后的方向，接近 0 时几乎按维单独搜。",
        "选择是一对一的：u 不和整个种群比，只和它的父代 x 比，更好才替换。因此好的个体不会被一次糟糕的重组冲掉，种群多样性也比「全体重选」掉得慢。"
      ],
      "formula": {
        "tex": "u_j = \\begin{cases} v_j & \\text{若 } r_j \\le CR \\text{ 或 } j=j_{\\mathrm{rand}} \\\\ x_j & \\text{否则} \\end{cases}",
        "caption": "j_rand 保证至少遗传一维变异分量。"
      }
    },
    {
      "title": "边界和评价次数",
      "paragraphs": [
        "差向量很容易把 u 推出搜索盒。常见处理是裁到边界，或按越界量反射。裁剪会让很多个体贴在墙上，形成假的收敛。反射或重新抽样这一维更干净。",
        "一次「代」评价的是整个种群。拿差分进化和只走一步的爬山比迭代次数，会把种群算法说得太慢。示例在二维球函数上用 rand/1/bin，F = 0.7，CR = 0.9。"
      ]
    }
  ],
  "pros": [
    "步长来自种群差值，尺度能自己变。",
    "一对一替换使它不像遗传算法那样容易丢掉好父代。",
    "实现短，是连续黑箱优化上应先跑的元启发式。"
  ],
  "cons": [
    "F 和 CR 仍要设，不同问题的好区域不一样。",
    "变量强相关时，经典 rand/1/bin 比 CMA-ES 慢。"
  ],
  "pitfalls": [
    {
      "title": "只按迭代次数和 PSO 比",
      "detail": "每代的评价次数等于种群大小。比较前先把横轴换成函数评价次数。"
    },
    {
      "title": "忘记 j_rand",
      "detail": "CR 很小时几乎不产生新向量，种群看起来在进化，其实停着。"
    }
  ],
  "knobs": [
    {
      "name": "F",
      "hint": "0.5 附近是常见起点。太大步子乱，太小等于不动。"
    },
    {
      "name": "CR",
      "hint": "可分函数用小 CR，变量耦合时用 0.8 以上。"
    },
    {
      "name": "种群大小",
      "hint": "常取维度的 5 到 10 倍。高维再加大，否则差向量很快共线。"
    }
  ],
  "python": [
    {
      "filename": "differential_evolution.py",
      "caption": "二维球函数，DE/rand/1/bin。F = 0.7，CR = 0.9，越界就裁回搜索盒。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(3)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\npop = 16\nX = rng.uniform(lo, hi, size=(pop, dim))\nfit = np.array([f(x) for x in X])\nF, CR = 0.7, 0.9\nfor _ in range(40):\n    for i in range(pop):\n        ids = [k for k in range(pop) if k != i]\n        a, b, c = X[rng.choice(ids, size=3, replace=False)]\n        v = a + F * (b - c)\n        cross = rng.random(dim) < CR\n        cross[int(rng.integers(0, dim))] = True\n        u = np.where(cross, v, X[i])\n        u = np.clip(u, lo, hi)\n        fu = f(u)\n        if fu <= fit[i]:\n            X[i], fit[i] = u, fu\nbest = float(fit.min())\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "shade",
    "evolution-strategies",
    "cma-es"
  ],
  "sources": [
    "Storn, R., Price, K. Differential evolution — a simple and efficient heuristic for global optimization over continuous spaces. Journal of Global Optimization, 1997."
  ]
},
{
  "id": "one-plus-one",
  "name": "(1+1) 进化策略",
  "nameEn": "(1+1) Evolution Strategy",
  "summary": "只有一个父代、一个高斯子代。子代更好就替换，并用 1/5 成功规则放大或缩小步长。",
  "family": "进化计算",
  "tasks": [
    "continuous",
    "large"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "1+1-ES",
    "(1+1)-ES",
    "二分之一成功规则",
    "Rechenberg"
  ],
  "principle": [
    {
      "title": "一个父代加一个高斯扰动",
      "paragraphs": [
        "父代 x 产生子代 $y = x + \\sigma \\mathcal{N}(0,I)$。y 更好则 x 变成 y，这是「加」选择：父代和子代一起竞争，父代不会无故被丢掉。只有一个父代，所以没有交叉。",
        "σ 是整体步长。太大，子代几乎总是更差，成功率为 0；太小，每次只挪一点点，成功率很高但进度慢。Rechenberg 对球函数和走廊模型算出一个平衡点：成功率大约 1/5 时进步最快。"
      ],
      "formula": {
        "tex": "y = x + \\sigma\\,\\mathcal{N}(0,I)",
        "caption": "所有坐标共用一个步长。坐标尺度差很多时，这比各维独立步长吃亏。"
      }
    },
    {
      "title": "1/5 规则怎么调 σ",
      "paragraphs": [
        "每若干代统计一次成功率。高于 1/5，说明步子偏保守，把 σ 乘上大于 1 的因子；低于 1/5，把 σ 乘上小于 1 的因子。因子通常取 0.85 和它的倒数，不必很精细。",
        "这条规则假设景观局部像二次碗或走廊。在平台、噪声很大或约束边界上，成功率的含义变了，σ 可能被错误地放大。它是连续进化策略的起点，不是高维病态问题的终点，那是 CMA-ES 的工作。"
      ]
    },
    {
      "title": "和爬山的差别",
      "paragraphs": [
        "高斯爬山也可以只接受改进，但步长是人手固定的。(1+1)-ES 的贡献是步长随成功率自动变。示例在二维球函数上每 10 代调整一次 σ，子代更好才留下。步长会变，接受规则仍然只看有没有改进。"
      ],
      "steps": [
        "从搜索盒里抽一个父代，给一个初始 σ。",
        "抽样一个高斯子代，更好才替换父代。",
        "记下这次是否成功。",
        "每 10 次按成功率把 σ 乘上 1/0.85 或 0.85。"
      ]
    }
  ],
  "pros": [
    "状态只有一个点和一个步长，行为完全可解释。",
    "1/5 规则在光滑单峰函数上自动把步长调到合适量级。",
    "是理解后来自适进步长和 CMA-ES 的基础。"
  ],
  "cons": [
    "没有种群，多峰函数上缺少并行探索。",
    "所有维共用一个 σ，变量尺度不一致时效率差。"
  ],
  "pitfalls": [
    {
      "title": "初始 σ 比搜索盒还大",
      "detail": "早期子代几乎都落在界外，成功率是 0，σ 会一路缩小到失去意义。初始 σ 用搜索盒宽度的几分之一。"
    },
    {
      "title": "每代都改 σ",
      "detail": "一次成败是噪声。至少累积十几次再调，否则步长抖得很厉害。"
    }
  ],
  "knobs": [
    {
      "name": "初始 σ",
      "hint": "约为 (上界-下界) 的 1/6 到 1/3。"
    },
    {
      "name": "调整窗口",
      "hint": "10 到 20 代统计一次成功率。目标成功率 0.2。"
    }
  ],
  "python": [
    {
      "filename": "one_plus_one_es.py",
      "caption": "二维球函数。(1+1)-ES 只接受更好的高斯子代，每 10 次按 1/5 成功率调整步长。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(4)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nx = rng.uniform(lo, hi, size=dim)\nsigma = 1.0\nbest = f(x)\nwindow, success = 10, 0\nfor gen in range(80):\n    y = np.clip(x + sigma * rng.normal(size=dim), lo, hi)\n    fy = f(y)\n    if fy <= best:\n        x, best = y, fy\n        success += 1\n    if (gen + 1) % window == 0:\n        sigma *= 1 / 0.85 if success / window > 0.2 else 0.85\n        success = 0\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "evolution-strategies",
    "cma-es",
    "hill-climbing"
  ],
  "sources": [
    "Rechenberg, I. Evolutionsstrategie: Optimierung technischer Systeme nach Prinzipien der biologischen Evolution. Frommann-Holzboog, 1973."
  ]
},
{
  "id": "evolution-strategies",
  "name": "进化策略",
  "nameEn": "Evolution Strategies",
  "summary": "用多个父代重组出更多子代，子代各自带高斯步长，选择只保留最好的 μ 个。",
  "family": "进化计算",
  "tasks": [
    "continuous",
    "large",
    "constrained"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "进化策略",
    "ES",
    "(μ,λ)-ES",
    "Schwefel"
  ],
  "principle": [
    {
      "title": "逗号选择和加号选择",
      "paragraphs": [
        "λ 个子代从 μ 个父代重组、变异而来。(μ, λ) 表示下一代父代只从这 λ 个子代里选，父代本身不自动存活，所以 λ 必须大于 μ。(μ+λ) 把父代也放进候选，利用上更强，多样性掉得更快。",
        "重组常用中间重组：子代的坐标和步长都取若干父代的平均，再加扰动。进化策略从 Rechenberg 和 Schwefel 开始就把步长当成要进化的参数，而不是外挂的常数。"
      ],
      "formula": {
        "tex": "\\sigma' = \\sigma \\exp(\\tau\\,\\mathcal{N}(0,1)), \\qquad y = x + \\sigma'\\,\\mathcal{N}(0,I)",
        "caption": "τ 常取 1/√dim。σ 用对数正态变异，保证为正。"
      }
    },
    {
      "title": "为什么用逗号",
      "paragraphs": [
        "加号选择下，一个偶然很好的父代可以活很多代，它的步长也一起冻结。景观变了或它只是噪声尖峰时，种群被这个父代拖住。逗号选择强迫每一代都换血，步长必须持续产生够好的子代，否则带这个步长的个体会被淘汰。",
        "示例用 (4, 16)-ES，中间重组两个随机父代，步长对数正态自适应，逗号选择。目标是二维球函数。"
      ]
    },
    {
      "title": "和差分进化、CMA-ES",
      "paragraphs": [
        "差分进化的步长来自个体之差，进化策略的步长是显式参数。CMA-ES 进一步不用各向同性的 σI，而用一个会旋转的协方差矩阵，专门对付变量相关和病态曲率。先跑通 (μ, λ)，再决定要不要上协方差。"
      ]
    }
  ],
  "pros": [
    "步长是进化出来的，不靠一条外部退火表。",
    "逗号选择能丢掉过时的步长。",
    "理论传统清楚，是 CMA-ES 的直接前身。"
  ],
  "cons": [
    "各向同性高斯对付不了旋转后的椭圆谷。",
    "μ 和 λ 的比例要设，λ 太小则选择噪声很大。"
  ],
  "pitfalls": [
    {
      "title": "λ 不大于 μ 还写着逗号策略",
      "detail": "子代不够填下一代，算法无法定义。常用 λ ≈ 4μ 到 10μ。"
    },
    {
      "title": "步长不加下限",
      "detail": "对数正态可以把它乘到数值下溢，之后所有子代都等于父代。给 σ 一个很小的下界。"
    }
  ],
  "knobs": [
    {
      "name": "μ 与 λ",
      "hint": "父代少、子代多，选择压力大。"
    },
    {
      "name": "τ",
      "hint": "步长变异的强度。维度升高时按 1/√n 减小。"
    }
  ],
  "python": [
    {
      "filename": "evolution_strategy.py",
      "caption": "(4, 16)-ES。两个父代取平均，步长乘以对数正态因子，下一代只从子代里挑最好的 4 个。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(5)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nmu, lam = 4, 16\nX = rng.uniform(lo, hi, size=(mu, dim))\nsig = np.full(mu, 1.0)\ntau = 1 / np.sqrt(dim)\nbest = min(f(x) for x in X)\nfor _ in range(40):\n    kids, ks = [], []\n    for _k in range(lam):\n        p, q = rng.choice(mu, size=2, replace=False)\n        sigma = float(np.exp(np.log(0.5 * (sig[p] + sig[q])) + tau * rng.normal()))\n        sigma = min(max(sigma, 1e-8), 5)\n        y = np.clip(0.5 * (X[p] + X[q]) + sigma * rng.normal(size=dim), lo, hi)\n        kids.append(y)\n        ks.append(sigma)\n    order = np.argsort([f(y) for y in kids])[:mu]\n    X = np.array([kids[i] for i in order])\n    sig = np.array([ks[i] for i in order])\n    best = min(best, f(X[0]))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "one-plus-one",
    "cma-es",
    "evolutionary-programming"
  ],
  "sources": [
    "Schwefel, H.-P. Evolution and Optimum Seeking. Wiley, 1995."
  ]
},
{
  "id": "evolutionary-programming",
  "name": "进化规划",
  "nameEn": "Evolutionary Programming",
  "summary": "每个个体只做高斯变异、不交叉。选择用锦标赛，父代和子代放在一起比。",
  "family": "进化计算",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "进化规划",
    "EP",
    "Fogel"
  ],
  "principle": [
    {
      "title": "变异是唯一的遗传操作",
      "paragraphs": [
        "进化规划从 Fogel 开始就强调表现型上的变异，而不是遗传算法那种比特交叉。连续版本里，每个个体带一个向量 x 和每个坐标的步长 σ。子代的步长先按对数正态更新，位置再加 $σ \\odot \\mathcal{N}(0,I)$。",
        "没有交叉是有意的。算法认为该保留的信息都在个体自己的参数里，不从别的个体拼接片段。这和差分进化、遗传算法都不同。"
      ],
      "formula": {
        "tex": "\\sigma_j \\leftarrow \\sigma_j \\exp(\\tau' N(0,1) + \\tau N_j(0,1))",
        "caption": "τ' 是整体因子，τ 是各维因子。两个都用，步长才既会一起缩放，又会彼此分化。"
      }
    },
    {
      "title": "锦标赛选择",
      "paragraphs": [
        "μ 个父代产生 μ 个子代，合成 2μ 个候选。每个候选和随机抽出的 q 个对手比目标值，记下赢的次数。赢的次数多的 μ 个成为下一代。q 常用 10 左右。",
        "锦标赛不需要适应度变换。最小化问题直接比函数值。它也保留一定的运气：稍差的个体如果抽到更差的对手，仍可能活下来，所以选择压力比直接截断温和。"
      ]
    },
    {
      "title": "和进化策略的差别",
      "paragraphs": [
        "两者都变异高斯步长。进化策略传统上强调重组和 (μ, λ) 截断；(μ+μ) 的进化规划强调锦标赛、不重组。现代实现常常互相借用。示例做的是带锦标赛的进化规划，二维球函数。"
      ]
    }
  ],
  "pros": [
    "每个坐标有自己的步长，尺度不同的变量能分开适应。",
    "锦标赛对目标的平移不敏感，不用设计适应度函数。",
    "没有交叉，行为比遗传算法少一个算子。"
  ],
  "cons": [
    "不重组，好的坐标组合只能靠变异自己撞上。",
    "锦标赛的 q 太小，选择几乎是噪声。"
  ],
  "pitfalls": [
    {
      "title": "步长初始成 0",
      "detail": "对数正态乘在 0 上还是 0，个体永远不动。初始 σ 用搜索范围的一个正的比例。"
    },
    {
      "title": "父代不进入锦标赛",
      "detail": "那就是逗号策略。进化规划的标准是父代和子代一起比。"
    }
  ],
  "knobs": [
    {
      "name": "锦标赛规模 q",
      "hint": "越大越接近只留最好的。10 是常用起点。"
    },
    {
      "name": "τ 与 τ'",
      "hint": "分别约 1/√(2√n) 和 1/√(2n)。维度低时别设得太大。"
    }
  ],
  "python": [
    {
      "filename": "evolutionary_programming.py",
      "caption": "每个个体带独立步长。父代与子代共 2μ 个，用 8 人锦标赛留下一半。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(6)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nmu = 12\nX = rng.uniform(lo, hi, size=(mu, dim))\nsig = np.full((mu, dim), 0.8)\ntau = 1 / np.sqrt(2 * np.sqrt(dim))\ntau_i = 1 / np.sqrt(2 * dim)\nbest = min(f(x) for x in X)\nfor _ in range(30):\n    child_x, child_s = [], []\n    for i in range(mu):\n        s = sig[i] * np.exp(tau * rng.normal() + tau_i * rng.normal(size=dim))\n        s = np.clip(s, 1e-8, 5)\n        y = np.clip(X[i] + s * rng.normal(size=dim), lo, hi)\n        child_x.append(y)\n        child_s.append(s)\n    cand_x = np.vstack([X, child_x])\n    cand_s = np.vstack([sig, child_s])\n    fit = np.array([f(x) for x in cand_x])\n    wins = np.zeros(len(cand_x))\n    for i in range(len(cand_x)):\n        foes = rng.choice(len(cand_x), size=8, replace=False)\n        wins[i] = np.sum(fit[i] <= fit[foes])\n    keep = np.argsort(-wins)[:mu]\n    X, sig = cand_x[keep], cand_s[keep]\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "evolution-strategies",
    "one-plus-one",
    "differential-evolution"
  ],
  "sources": [
    "Fogel, D. B. Evolutionary Computation: Toward a New Philosophy of Machine Intelligence. IEEE Press, 1995."
  ]
},
{
  "id": "genetic-algorithm",
  "name": "遗传算法",
  "nameEn": "Genetic Algorithm",
  "summary": "用选择、交叉和变异维持一个种群。排列问题要使用能保住合法顺序的交叉，而不是逐位硬拼。",
  "family": "进化计算",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling",
    "packing",
    "feature",
    "continuous"
  ],
  "libraries": [
    "DEAP",
    "pymoo",
    "纯 NumPy"
  ],
  "aliases": [
    "遗传算法",
    "GA",
    "顺序交叉",
    "OX"
  ],
  "principle": [
    {
      "title": "三个算子各管一件事",
      "paragraphs": [
        "选择决定谁有资格当父母，常用锦标赛：随机抽几个，留目标最好的。交叉把两个父代的片段拼成子代，负责继承。变异以很小的概率改动子代，负责把已经从种群里消失的模式重新引进来。",
        "实数编码可以用模拟二进制交叉（SBX）。0/1 特征可以用单点或均匀交叉。排列不能逐位交叉，否则一座城市会出现两次。顺序交叉 OX 把一个父代的一段原样留下，其余城市按另一个父代的相对顺序填进空位。"
      ],
      "formula": {
        "tex": "\\text{子代} = \\text{父代 1 的片段} \\cup \\text{父代 2 的相对顺序}",
        "caption": "OX 保证子代仍是一个排列。片段的位置决定继承的是一段相邻关系。"
      }
    },
    {
      "title": "选择压力和多样性",
      "paragraphs": [
        "锦标赛越大，越好的个体越垄断下一代，收敛快，也容易早熟。精英保留把上一代最好的若干个直接复制进下一代，防止交叉把当前最好解拆坏。精英太多，种群会很快变成同一个体的副本。",
        "适应度要和处理约束的方式分开。把惩罚加进目标后再做锦标赛，是最常见的做法，但惩罚的权重会支配选择。特征选择还要在误差之外惩罚特征个数，否则算法偏向全选。"
      ]
    },
    {
      "title": "示例是排列上的 GA",
      "paragraphs": [
        "10 个城市，个体是一条回路。锦标赛选出父代，顺序交叉，再以一定概率交换两个位置。每代保留 2 个精英。它演示的是组合遗传算法；连续和 0/1 编码换的是交叉，选择框架不变。"
      ]
    }
  ],
  "pros": [
    "编码灵活，排列、子集、实数向量和调度都能表示。",
    "种群同时保留多份结构，比单点爬山更能试不同片段。",
    "有大量现成的交叉算子可以对着问题选。"
  ],
  "cons": [
    "交叉算子选错会大量产生非法解或无意义的拼接。",
    "不加局部搜索时，排列问题的收敛往往偏慢。"
  ],
  "pitfalls": [
    {
      "title": "对排列做均匀交叉",
      "detail": "城市重复、有的城市消失，修复又会破坏交叉刚继承的顺序。排列请用 OX、PMX 或边重组。"
    },
    {
      "title": "适应度直接用原始目标且数量级极大",
      "detail": "轮盘赌会被尺度支配。锦标赛不需要把目标变成正数，更稳。"
    }
  ],
  "knobs": [
    {
      "name": "锦标赛规模",
      "hint": "2 或 3 比较温和。更大则接近只繁殖当前最好。"
    },
    {
      "name": "变异概率",
      "hint": "每个个体 0.1 到 0.3 做一次交换是排列上的常见起点。"
    },
    {
      "name": "精英个数",
      "hint": "1 到 2 个通常够用。"
    }
  ],
  "python": [
    {
      "filename": "genetic_algorithm.py",
      "caption": "10 城旅行商。顺序交叉保留一段父代，其余城市按另一父代的顺序填入，再偶尔交换两个位置。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef ox(p1, p2):\n    a, b = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    child = [-1] * n\n    child[a:b] = p1[a:b]\n    fill = [city for city in p2 if city not in child]\n    j = 0\n    for i in range(n):\n        if child[i] < 0:\n            child[i] = fill[j]\n            j += 1\n    return child\n\npop_size = 20\npop = [list(rng.permutation(n)) for _ in range(pop_size)]\nbest = min(tour_len(t) for t in pop)\nfor _ in range(40):\n    ranked = sorted(pop, key=tour_len)\n    best = min(best, tour_len(ranked[0]))\n    nxt = [ranked[0][:], ranked[1][:]]\n    while len(nxt) < pop_size:\n        def pick():\n            group = [pop[int(i)] for i in rng.choice(pop_size, size=3, replace=False)]\n            return min(group, key=tour_len)\n        child = ox(pick(), pick())\n        if rng.random() < 0.3:\n            i, j = (int(v) for v in rng.choice(n, size=2, replace=False))\n            child[i], child[j] = child[j], child[i]\n        nxt.append(child)\n    pop = nxt\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "memetic",
    "differential-evolution",
    "one-plus-one"
  ],
  "sources": [
    "Holland, J. H. Adaptation in Natural and Artificial Systems. University of Michigan Press, 1975."
  ]
},
{
  "id": "memetic",
  "name": "模因算法",
  "nameEn": "Memetic Algorithm",
  "summary": "遗传算法负责重组片段，每个子代再做局部搜索。进化的是局部最优，不是生的随机解。",
  "family": "进化计算",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling"
  ],
  "libraries": [
    "DEAP",
    "纯 NumPy"
  ],
  "aliases": [
    "模因算法",
    "memetic",
    "文化基因算法",
    "混合遗传算法"
  ],
  "principle": [
    {
      "title": "先交叉，再爬到局部最优",
      "paragraphs": [
        "Moscato 把局部搜索看成文化上的「模因」：个体出生后会学习，而不只是遗传。实现上，交叉和变异产生的子代立刻用 2-opt、插入或专门的启发式改进到局部最优，然后再放回种群。",
        "因此种群里几乎每个个体都是某个邻域的局部最优。选择和交叉发生在这些局部最优之间，和迭代局部搜索的「扰动再局部搜索」是同一直觉，只是一次处理一群，而且用交叉代替随机扰动。"
      ],
      "formula": {
        "tex": "c' = \\mathrm{LocalSearch}(\\mathrm{Crossover}(p_1, p_2))",
        "caption": "局部搜索要真正做完。只做一轮改进，模因的成分就很弱。"
      }
    },
    {
      "title": "预算花在局部搜索上",
      "paragraphs": [
        "同样的评价次数，模因算法的代数会比纯遗传算法少很多，因为每个子代都要爬完。这通常是值得的：排列问题上，交叉直接拼出来的回路往往有交叉边，2-opt 几步就能拆掉。",
        "局部搜索太强、种群太小，所有个体会变成同一个局部最优，交叉不再产生新东西。要留变异，或者在局部搜索里用不同邻域。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "和遗传算法同一套顺序交叉，但每个子代都做彻底的 2-opt。种群更小、代数更少，因为单次局部搜索已经把邻域里的改进吃完。比较时看的是回路长度，不是代数。局部搜索的评估也要算进预算。"
      ]
    }
  ],
  "pros": [
    "把遗传算法的重组和局部搜索的精细改进放在一起。",
    "在旅行商、调度和二次分配上通常明显强于不做局部搜索的 GA。",
    "局部搜索可以换成问题专用的启发式，框架不变。"
  ],
  "cons": [
    "每个子代都很贵，种群不能大。",
    "局部搜索的邻域若和交叉保留的结构冲突，交叉的好处会被立刻洗掉。"
  ],
  "pitfalls": [
    {
      "title": "局部搜索只用了和变异一样的小动作",
      "detail": "子代还没离开交叉产生的那个盆地，模因阶段没有额外贡献。"
    },
    {
      "title": "用代数和纯 GA 比",
      "detail": "一代模因算法里包含多次邻域扫描。应比函数评价或邻域评估次数。"
    }
  ],
  "knobs": [
    {
      "name": "局部搜索的邻域",
      "hint": "旅行商用 2-opt 是基线。更强可以用 Lin–Kernighan，但每个子代会很慢。"
    },
    {
      "name": "种群大小",
      "hint": "10 到 30 往往够。再大，预算都耗在重复爬相似的解。"
    }
  ],
  "python": [
    {
      "filename": "memetic.py",
      "caption": "顺序交叉之后，每个子代都做 2-opt。种群里保留的是局部最优回路。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef two_opt(tour):\n    tour = list(tour)\n    improved = True\n    while improved:\n        improved = False\n        best_len = tour_len(tour)\n        for i in range(n):\n            for k in range(i + 1, n):\n                cand = tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n                val = tour_len(cand)\n                if val + 1e-12 < best_len:\n                    tour = cand\n                    best_len = val\n                    improved = True\n                    break\n            if improved:\n                break\n    return tour\n\ndef neighbor(tour):\n    i, k = sorted(int(x) for x in rng.choice(n, size=2, replace=False))\n    if k == i:\n        return tour[:]\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ndef ox(p1, p2):\n    a, b = sorted(int(v) for v in rng.choice(n, size=2, replace=False))\n    child = [-1] * n\n    child[a:b] = p1[a:b]\n    fill = [city for city in p2 if city not in child]\n    j = 0\n    for i in range(n):\n        if child[i] < 0:\n            child[i] = fill[j]\n            j += 1\n    return child\n\npop = [two_opt(list(rng.permutation(n))) for _ in range(8)]\nbest = min(tour_len(t) for t in pop)\nfor _ in range(12):\n    pop = sorted(pop, key=tour_len)\n    best = min(best, tour_len(pop[0]))\n    nxt = [pop[0][:], pop[1][:]]\n    while len(nxt) < 8:\n        group = [pop[int(i)] for i in rng.choice(8, size=3, replace=False)]\n        other = [pop[int(i)] for i in rng.choice(8, size=3, replace=False)]\n        child = two_opt(ox(min(group, key=tour_len), min(other, key=tour_len)))\n        nxt.append(child)\n    pop = nxt\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "genetic-algorithm",
    "iterated-local-search",
    "two-opt"
  ],
  "sources": [
    "Moscato, P. On evolution, search, optimization, genetic algorithms and martial arts: towards memetic algorithms. Caltech Concurrent Computation Program, Report 826, 1989."
  ]
},
{
  "id": "cma-es",
  "name": "CMA-ES",
  "nameEn": "Covariance Matrix Adaptation Evolution Strategy",
  "summary": "用一个会旋转、会伸缩的高斯分布抽样子代，并按成功子代更新均值、步长和协方差。",
  "family": "进化计算",
  "tasks": [
    "continuous",
    "large",
    "constrained"
  ],
  "libraries": [
    "pycma",
    "纯 NumPy"
  ],
  "aliases": [
    "CMA-ES",
    "协方差矩阵自适应",
    "Hansen"
  ],
  "principle": [
    {
      "title": "搜索分布是高斯，不是一群点的规则",
      "paragraphs": [
        "CMA-ES 不保存一条条需要交叉的染色体。它维护均值 m、整体步长 σ 和协方差 C。每一代从 $\\mathcal{N}(m, \\sigma^2 C)$ 抽 λ 个子代，取最好的 μ 个，用它们的加权平均更新均值。",
        "C 的作用是记住「哪几个方向上的进步是一起发生的」。变量旋转、尺度差很大时，各向同性的进化策略会沿谷壁来回撞；协方差把高斯拉成贴着谷底的椭圆。"
      ],
      "formula": {
        "tex": "x_k \\sim \\mathcal{N}(m, \\sigma^2 C)",
        "caption": "λ 常取 4+3 ln n，μ 取 λ 的一半。权重对名次取对数，越好越大。"
      }
    },
    {
      "title": "步长和协方差分开适应",
      "paragraphs": [
        "步长用进化路径 $p_\\sigma$。把均值的位移用 $C^{-1/2}$ 变回各向同性坐标，看它和随机向量的长度相比是太长还是太短。太长说明步子偏保守，σ 增大；来回对消则 σ 减小。",
        "协方差用另一条路径 $p_c$ 做秩一更新，再用本代成功子代做秩 μ 更新。$p_c$ 只有在步长路径看起来正常时才累积，避免步长失配时把噪声写进 C。"
      ],
      "formula": {
        "tex": "C \\leftarrow (1-c_1-c_\\mu)C + c_1 p_c p_c^\\top + c_\\mu \\sum_{i=1}^{\\mu} w_i y_i y_i^\\top",
        "caption": "y_i 是选中子代相对旧均值的标准化位移。常数取 Hansen 的默认组合。"
      }
    },
    {
      "title": "示例是完整的小规模 CMA-ES",
      "paragraphs": [
        "三维球函数，λ 和权重按 Hansen 的公式取，协方差用 Cholesky 抽样。这不是对角近似。跑几十代后均值应非常接近原点。高维可分问题再考虑可分离 CMA-ES，以免存储 n×n 的矩阵。"
      ]
    }
  ],
  "pros": [
    "能适应变量之间的相关性和不同尺度，是连续黑箱优化的强基线。",
    "步长和形状分开更新，不容易因为一个参数错而全盘失效。",
    "默认超参数对很多问题不用重调。"
  ],
  "cons": [
    "协方差是 n×n，维度到几百以上内存和每代分解都贵。",
    "种群和更新假设噪声不大。评价噪声很强时要加大种群或改用专门的噪声变体。"
  ],
  "pitfalls": [
    {
      "title": "用种群的精英抄一份当 CMA-ES",
      "detail": "只留最好的几个点、不更新 C 和 σ，就退化成各向同性 ES。协方差更新才是这个算法。"
    },
    {
      "title": "初始 σ 设得极小",
      "detail": "分布还没覆盖到谷底就开始缩步长，会停在起点附近。初始 σ 应和搜索范围同一量级。"
    }
  ],
  "knobs": [
    {
      "name": "初始 σ",
      "hint": "约为各维搜索区间宽度的 1/3。"
    },
    {
      "name": "种群 λ",
      "hint": "默认为 4+3 ln n。噪声大或想更全局时再加大。"
    }
  ],
  "python": [
    {
      "filename": "cma_es.py",
      "caption": "三维球函数上的 CMA-ES：对数权重、两条进化路径、秩一加秩 μ 的协方差更新。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(7)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 3\n\nlam = 4 + int(np.floor(3 * np.log(dim)))\nmu = lam // 2\nweights = np.log(mu + 0.5) - np.log(np.arange(1, mu + 1))\nweights = weights / weights.sum()\nmueff = 1 / np.sum(weights ** 2)\ncs = (mueff + 2) / (dim + mueff + 5)\nds = 1 + 2 * max(0, np.sqrt((mueff - 1) / (dim + 1)) - 1) + cs\ncc = (4 + mueff / dim) / (dim + 4 + 2 * mueff / dim)\nc1 = 2 / ((dim + 1.3) ** 2 + mueff)\ncmu = min(1 - c1, 2 * (mueff - 2 + 1 / mueff) / ((dim + 2) ** 2 + mueff))\nchi = dim ** 0.5 * (1 - 1 / (4 * dim) + 1 / (21 * dim ** 2))\nm = rng.uniform(lo, hi, size=dim)\nsigma, C = 2.0, np.eye(dim)\npc, ps = np.zeros(dim), np.zeros(dim)\nbest = f(m)\nfor gen in range(50):\n    L = np.linalg.cholesky(C + 1e-12 * np.eye(dim))\n    Y = rng.normal(size=(lam, dim)) @ L.T\n    X = m + sigma * Y\n    order = np.argsort([f(x) for x in X])\n    Ysel = Y[order[:mu]]\n    ymean = weights @ Ysel\n    m = m + sigma * ymean\n    ps = (1 - cs) * ps + np.sqrt(cs * (2 - cs) * mueff) * np.linalg.solve(L, ymean)\n    hsig = float(np.linalg.norm(ps) / np.sqrt(1 - (1 - cs) ** (2 * (gen + 1))) < (1.4 + 2 / (dim + 1)) * chi)\n    pc = (1 - cc) * pc + hsig * np.sqrt(cc * (2 - cc) * mueff) * ymean\n    C = (1 - c1 - cmu + c1 * (1 - hsig) * cc * (2 - cc)) * C + c1 * np.outer(pc, pc)\n    for i in range(mu):\n        C = C + cmu * weights[i] * np.outer(Ysel[i], Ysel[i])\n    sigma *= np.exp((cs / ds) * (np.linalg.norm(ps) / chi - 1))\n    best = min(best, f(m))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "evolution-strategies",
    "differential-evolution",
    "shade"
  ],
  "sources": [
    "Hansen, N., Ostermeier, A. Completely derandomized self-adaptation in evolution strategies. Evolutionary Computation, 2001."
  ]
},
{
  "id": "shade",
  "name": "SHADE",
  "nameEn": "Success-History Adaptation of Differential Evolution",
  "summary": "把最近成功的 F 和 CR 记在一张记忆表里，用 current-to-pbest/1 变异，失败的父代放进外部档案。",
  "family": "进化计算",
  "tasks": [
    "continuous",
    "large"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "SHADE",
    "成功历史自适应",
    "current-to-pbest"
  ],
  "principle": [
    {
      "title": "参数从成功历史里抽",
      "paragraphs": [
        "经典差分进化的 F 和 CR 是常数。SHADE 准备长度为 H 的记忆，里面是过去成功代用过的 F 和 CR 的加权平均。每一代每个个体随机选一格记忆，F 从以该记忆为中心的柯西分布抽取，CR 从正态分布抽取。",
        "这一代结束后，只用那些真的替换了父代的试验向量来更新被抽中的记忆格。权重是改进量，改进越多的参数组合记性越重。记忆写满后循环覆盖。"
      ],
      "formula": {
        "tex": "v = x_i + F_i(x_{\\mathrm{pbest}}-x_i) + F_i(x_{r_1}-\\tilde{x}_{r_2})",
        "caption": "pbest 从当前最好的若干个里随机抽。第二项的 x 可以来自种群，也可以来自外部档案。"
      }
    },
    {
      "title": "外部档案防止步子变短",
      "paragraphs": [
        "一对一替换会让种群越来越像。差向量如果只在种群内部取，后期会变得很短。SHADE 把被替换掉的父代放进档案，变异时 r2 有机会从档案里抽，从而保留一段「刚才还存在的差异」。档案超过种群大小就随机删。",
        "p 控制 pbest 的比例。p 小，更贪当前最好；p 大，更接近 rand/1。Tanabe 和 Fukunaga 的 L-SHADE 再把种群大小线性减小，这里的示例不做种群缩减，只做 SHADE 的记忆和档案。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "二维球函数，记忆长度 4，p = 0.2。F 限制在 (0, 1]，CR 限制在 [0, 1]。它用来说明参数是被成功替换「记下来」的，不是网格搜索事先给定的。"
      ]
    }
  ],
  "pros": [
    "F 和 CR 跟着近期成功的取值走，少做一次网格。",
    "current-to-pbest 比纯 rand/1 更会利用当前精英。",
    "档案让差向量在种群趋同之后仍有长度。"
  ],
  "cons": [
    "记忆长度、p 和档案大小仍然是参数。",
    "实现明显长于经典差分进化，小问题上看不出差别。"
  ],
  "pitfalls": [
    {
      "title": "柯西分布抽到的 F 不截断",
      "detail": "F ≤ 0 时差向量反向或消失。F 为负要重抽，大于 1 则截成 1。"
    },
    {
      "title": "档案无限增长",
      "detail": "被替换的父代每代都在增加。档案应限制在种群规模，否则后期几乎只从档案抽样。"
    }
  ],
  "knobs": [
    {
      "name": "记忆长度 H",
      "hint": "5 到 10 是论文里的常用值。小种群可以用更短的记忆。"
    },
    {
      "name": "p",
      "hint": "0.05 到 0.2。越小越偏向当前最好的那几个个体。"
    }
  ],
  "python": [
    {
      "filename": "shade.py",
      "caption": "SHADE：F 从成功记忆的柯西分布抽取，CR 从正态分布抽取，被替换的父代进入外部档案。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(8)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\npop = 16\nH = 4\nX = rng.uniform(lo, hi, size=(pop, dim))\nfit = np.array([f(x) for x in X])\nmem_f = np.full(H, 0.5)\nmem_cr = np.full(H, 0.5)\narchive = []\nk = 0\nfor _ in range(35):\n    sf, scr, sd = [], [], []\n    order = np.argsort(fit)\n    pcount = max(2, int(0.2 * pop))\n    for i in range(pop):\n        r = int(rng.integers(0, H))\n        fi = -1\n        while fi <= 0:\n            fi = float(rng.standard_cauchy() * 0.1 + mem_f[r])\n        fi = min(fi, 1)\n        cr = float(np.clip(rng.normal(mem_cr[r], 0.1), 0, 1))\n        pbest = X[int(order[int(rng.integers(0, pcount))])]\n        pool = list(range(pop))\n        pool.remove(i)\n        r1 = int(rng.choice(pool))\n        union = list(X) + archive\n        r2v = union[int(rng.integers(0, len(union)))]\n        v = X[i] + fi * (pbest - X[i]) + fi * (X[r1] - r2v)\n        cross = rng.random(dim) < cr\n        cross[int(rng.integers(0, dim))] = True\n        u = np.clip(np.where(cross, v, X[i]), lo, hi)\n        fu = f(u)\n        if fu <= fit[i]:\n            archive.append(X[i].copy())\n            sd.append(fit[i] - fu)\n            sf.append(fi)\n            scr.append(cr)\n            X[i], fit[i] = u, fu\n    if len(archive) > pop:\n        archive = [archive[int(i)] for i in rng.choice(len(archive), size=pop, replace=False)]\n    if sd:\n        w = np.array(sd)\n        w = w / w.sum()\n        mem_f[k] = np.sum(w * np.array(sf) ** 2) / np.sum(w * np.array(sf))\n        mem_cr[k] = float(np.sum(w * np.array(scr)))\n        k = (k + 1) % H\nbest = float(fit.min())\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "differential-evolution",
    "cma-es",
    "jaya"
  ],
  "sources": [
    "Tanabe, R., Fukunaga, A. Success-history based parameter adaptation for differential evolution. IEEE Congress on Evolutionary Computation, 2013."
  ]
},
{
  "id": "genetic-programming",
  "name": "遗传规划",
  "nameEn": "Genetic Programming",
  "summary": "个体是一棵表达式树。交叉交换两棵树的子树，变异换掉一棵随机子树，选择按拟合误差。",
  "family": "进化计算",
  "tasks": [
    "continuous",
    "feature"
  ],
  "libraries": [
    "DEAP",
    "纯 Python"
  ],
  "aliases": [
    "遗传规划",
    "GP",
    "符号回归"
  ],
  "principle": [
    {
      "title": "程序是树",
      "paragraphs": [
        "遗传规划搜索的不是一组系数，而是表达式本身。叶节点是变量 x 或常数，内部节点是加法和乘法。一棵树读出来就是一个函数。Koza 用这种表示做符号回归：给一组 (x, y)，找出拟合它们的表达式。",
        "交叉随机选两棵树的两个节点，交换以它们为根的子树。这样一段公式可以从一个程序搬到另一个程序里。变异则随机生成一棵小树，替换某个子树。树深要设上限，否则乘法会把表达式吹得很大。"
      ],
      "formula": {
        "tex": "\\mathrm{child}=\\mathrm{swap}(T_1, T_2)",
        "caption": "交换的是子树，不是某一个系数。深度超过上限的子代丢掉，重新生成。"
      }
    },
    {
      "title": "适应度是误差",
      "paragraphs": [
        "在一组固定的 x 上计算树的值和目标 y 的均方误差。误差越小越好。常数叶节点只取少数几个整数，避免搜索变成连续的系数拟合。真正要拟合的结构是 x^2 + x 这一类多项式。",
        "示例的目标是 y = x^2 + x，8 个采样点。种群 30，交叉和变异之后用锦标赛留下误差更小的树。打印最好的均方误差。"
      ]
    },
    {
      "title": "和遗传算法",
      "paragraphs": [
        "遗传算法的染色体长度通常固定。遗传规划的树大小会变，交叉可能产生很深的树，所以要有深度限制或简约压力。没有这道限制，种群会被无法计算的大树占满，误差也不再可信。"
      ]
    }
  ],
  "pros": [
    "能搜索表达式的结构，而不是只调已知公式的系数。",
    "子树交叉对应「把一段有用的公式搬到另一棵树上」。",
    "符号回归的结果可以直接读。"
  ],
  "cons": [
    "树会膨胀，评估越来越贵。",
    "只靠误差时，更复杂的等价表达式也会被留下。"
  ],
  "pitfalls": [
    {
      "title": "不限制深度",
      "detail": "乘法嵌套几层以后数值溢出，误差变成无穷，选择失去意义。"
    },
    {
      "title": "采样点太少还声称找到了公式",
      "detail": "8 个点上误差小，不代表表达式在整个实轴上都对。"
    }
  ],
  "knobs": [
    {
      "name": "最大深度",
      "hint": "示例生成时不超过 3，交叉后超过 4 就重来。"
    },
    {
      "name": "函数集",
      "hint": "只有加和乘。加上除法必须处理除零。"
    }
  ],
  "python": [
    {
      "filename": "genetic_programming.py",
      "caption": "用加法和乘法的表达式树拟合 y = x^2 + x。交叉交换子树，打印最好的均方误差。",
      "requires": "Python 标准库",
      "code": "import random\nrandom.seed(0)\nxs = [i / 2 for i in range(-4, 4)]\nys = [x * x + x for x in xs]\n\ndef rand_tree(depth):\n    if depth == 0 or random.random() < 0.35:\n        return (\"x\",) if random.random() < 0.7 else (\"c\", random.choice([-1.0, 0.0, 1.0, 2.0]))\n    op = random.choice([\"+\", \"*\"])\n    return (op, rand_tree(depth - 1), rand_tree(depth - 1))\n\ndef ev(node, x):\n    if node[0] == \"x\":\n        return x\n    if node[0] == \"c\":\n        return node[1]\n    a, b = ev(node[1], x), ev(node[2], x)\n    return a + b if node[0] == \"+\" else a * b\n\ndef mse(node):\n    err = 0.0\n    for x, y in zip(xs, ys):\n        value = ev(node, x)\n        if abs(value) > 1e6:\n            return 1e6\n        err += (value - y) ** 2\n    return err / len(xs)\n\ndef subtrees(node):\n    found = [node]\n    if node[0] in (\"+\", \"*\"):\n        found += subtrees(node[1]) + subtrees(node[2])\n    return found\n\ndef replace(node, target, fresh):\n    if node is target:\n        return fresh\n    if node[0] not in (\"+\", \"*\"):\n        return node\n    return (node[0], replace(node[1], target, fresh), replace(node[2], target, fresh))\n\npop = [rand_tree(3) for _ in range(30)]\nbest = min(mse(t) for t in pop)\nfor _ in range(25):\n    nxt = []\n    while len(nxt) < 30:\n        group = random.sample(pop, 3)\n        parent = min(group, key=mse)\n        other = min(random.sample(pop, 3), key=mse)\n        if random.random() < 0.7:\n            a = random.choice(subtrees(parent))\n            b = random.choice(subtrees(other))\n            child = replace(parent, a, b)\n        else:\n            child = replace(parent, random.choice(subtrees(parent)), rand_tree(2))\n        if len(subtrees(child)) > 16:\n            child = rand_tree(3)\n        nxt.append(child)\n    pop = nxt\n    best = min(best, min(mse(t) for t in pop))\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "genetic-algorithm",
    "differential-evolution",
    "one-plus-one"
  ],
  "sources": [
    "Koza, J. R. Genetic Programming: On the Programming of Computers by Means of Natural Selection. MIT Press, 1992."
  ]
}
];
