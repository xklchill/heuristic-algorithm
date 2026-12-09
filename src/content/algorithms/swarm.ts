import type { Algorithm } from "../types";

export const swarmAlgorithms: Algorithm[] = [
{
  "id": "pso",
  "name": "粒子群优化",
  "nameEn": "Particle Swarm Optimization",
  "summary": "每个粒子保留惯性速度，同时被自己的历史最优和群体最优牵引，位置由速度累加得到。",
  "family": "群体智能",
  "tasks": [
    "continuous",
    "large"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "粒子群",
    "PSO",
    "Kennedy"
  ],
  "principle": [
    {
      "title": "速度是三项之和",
      "paragraphs": [
        "第 i 个粒子保存位置 x、速度 v，以及它自己到过的最好位置 p。群体另外共享一个全局最好位置 g。每一拍先更新速度，再把速度加到位置上。速度不是重新抽样，而是上一拍速度留下来的一部分，加上指向 p 和指向 g 的两段位移。",
        "两项位移的系数都带独立的均匀随机数，而且是逐维抽取的，所以同一次更新里各坐标的步长不一样。位置更新之后凡是超出 $[lo, hi]$ 的坐标都裁回去。示例把速度的每个分量限制在搜索盒宽度的 $0.2$ 倍以内，否则粒子一步就会贴死在边界上。"
      ],
      "formula": {
        "tex": "v \\leftarrow w v + c_1 r_1 (p-x) + c_2 r_2 (g-x)",
        "caption": "w 是惯性权重，c1、c2 是认知和社会学习因子，r1、r2 为 [0,1] 上的随机向量。"
      }
    },
    {
      "title": "惯性从大收到小",
      "paragraphs": [
        "Shi 和 Eberhart 把 $w$ 从大约 0.9 线性降到 0.4。前期惯性大，粒子沿原来的方向冲，用来扫过搜索盒；后期惯性小，速度里几乎只剩下朝 p 和朝 g 的拉力，种群在最优点附近收拢。示例就用这条直线：$w$ 从 0.9 降到 0.4，$c_1=c_2=1.5$。",
        "这是同步更新：本拍所有粒子都用上一拍的 p 和同一个 g 来算速度，全部飞完再比较函数值，更好才写入该粒子的 p，全群最好才替换 g。比较的是球函数本身，越小越好，不另做适应度变换。"
      ]
    },
    {
      "title": "示例在二维球上飞 60 拍",
      "paragraphs": [
        "20 个粒子的初始位置在搜索盒里均匀抽取，初始速度在 [-1, 1] 上均匀抽取。球函数的梯度指向原点，社会项会把粒子往当前最好的那一只拉，惯性下降之后速度被上限卡住，不会再冲出盒子。",
        "一次迭代的计算量和粒子数乘维度成正比，没有两两距离。维度升高时主要多出来的是每个向量的长度，所以它被标成可以上规模的连续优化。特征选择要另加转移函数，那不是这条更新本身。"
      ],
      "steps": [
        "初始化位置、速度和每个粒子的历史最优。",
        "按当前惯性计算速度并裁剪，再更新位置并裁回搜索盒。",
        "更小的函数值写入个体最优，全群最好写入 g。",
        "惯性线性下降，重复到规定迭代。"
      ]
    }
  ],
  "pros": [
    "更新是一次向量加法，单步便宜，维度升高时仍然是线性代价。",
    "自己的历史最优和群体最优分开记，一个好粒子不会把别人的记忆抹掉。",
    "惯性日程和速度上限的含义明确，出了问题知道该收哪一个。"
  ],
  "cons": [
    "g 一旦长期不变，所有粒子都朝同一个点收，多峰上容易整群早熟。",
    "速度上限、惯性上下界和学习因子绑在一起，换一个目标尺度就要重看一遍。"
  ],
  "pitfalls": [
    {
      "title": "不限制速度",
      "detail": "c2 乘上离 g 的距离之后，速度可以一拍大过整个搜索盒。位置被裁到边界后若速度仍不削，粒子就贴在墙上出不来。"
    },
    {
      "title": "惯性不下降",
      "detail": "w 一直停在 0.9 时，粒子在最优点两侧来回冲，个体最优已经很好，当前位置却停不住。"
    }
  ],
  "knobs": [
    {
      "name": "惯性日程",
      "hint": "线性从 0.9 到 0.4 是常用起点。下界太高会在碗底振荡，上界太低则开头就不探索。"
    },
    {
      "name": "速度上限",
      "hint": "常取搜索盒宽度的 0.1 到 0.5。和 c1、c2 一起决定一拍最多走多远。"
    },
    {
      "name": "c1 与 c2",
      "hint": "两者都取 1.5 或 2。c2 远大于 c1 时，粒子忽略自己的历史，更早聚到 g。"
    }
  ],
  "python": [
    {
      "filename": "pso_sphere.py",
      "caption": "二维球函数，20 个粒子、60 次迭代。惯性从 0.9 线性降到 0.4，c1=c2=1.5，速度限制在盒宽的 0.2 倍。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(11)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 20, 60\nx = rng.uniform(lo, hi, size=(n, dim))\nv = rng.uniform(-1.0, 1.0, size=(n, dim))\npbest = x.copy()\npbest_f = np.array([f(xi) for xi in x])\ngi = int(np.argmin(pbest_f))\ngbest = pbest[gi].copy()\nbest = float(pbest_f[gi])\nvmax = 0.2 * (hi - lo)\nc1, c2 = 1.5, 1.5\nfor t in range(iters):\n    w = 0.9 - 0.5 * t / (iters - 1)\n    r1 = rng.random((n, dim))\n    r2 = rng.random((n, dim))\n    v = w * v + c1 * r1 * (pbest - x) + c2 * r2 * (gbest - x)\n    v = np.clip(v, -vmax, vmax)\n    x = np.clip(x + v, lo, hi)\n    fit = np.array([f(xi) for xi in x])\n    improved = fit < pbest_f\n    pbest[improved] = x[improved]\n    pbest_f[improved] = fit[improved]\n    gi = int(np.argmin(pbest_f))\n    if pbest_f[gi] < best:\n        best = float(pbest_f[gi])\n        gbest = pbest[gi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gwo",
    "woa",
    "bat"
  ],
  "sources": [
    "Kennedy, J., Eberhart, R. Particle swarm optimization. Proceedings of ICNN'95 - International Conference on Neural Networks, 1995, pp. 1942–1948."
  ]
},
{
  "id": "abc",
  "name": "人工蜂群算法",
  "nameEn": "Artificial Bee Colony",
  "summary": "雇佣蜂在蜜源旁做贪婪试探，观察蜂按适应度轮盘赌跟进，长期不改进的蜜源由侦察蜂整组重抽。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "人工蜂群",
    "ABC",
    "Karaboga"
  ],
  "principle": [
    {
      "title": "一次只改一个坐标",
      "paragraphs": [
        "蜜源个数记为 SN，雇佣蜂和观察蜂各 SN 只，一只雇佣蜂固定看一个蜜源。邻域不是各向同性的高斯，而是 Karaboga 的差分：$v_j = x_{i,j} + \\phi (x_{i,j} - x_{k,j})$。k 是另一只蜜源，j 是随机选中的一维，$\\phi$ 在 $[-1,1]$ 上均匀抽取。其余坐标原样不动。",
        "新位置裁回搜索盒后和旧蜜源比函数值，更小才替换，否则这个蜜源的失败次数 trial 加一。最小化问题不能把 f 直接拿去抽样：观察蜂使用的适应度是 1/(1+f)，f 越小适应度越大，轮盘赌才偏向好蜜源。"
      ],
      "formula": {
        "tex": "v_j = x_{i,j} + \\phi (x_{i,j}-x_{k,j}), \\quad \\phi \\in [-1,1]",
        "caption": "k 不等于 i。一次试探只写一维，其余维保持为原蜜源。"
      }
    },
    {
      "title": "三阶段在同一轮里按顺序做",
      "paragraphs": [
        "先让每只雇佣蜂各试一次。再按适应度 $1/(1+f)$ 做 SN 次轮盘赌，被选中的蜜源再做同样的一维试探，成功则 trial 清零，失败则 trial 再加一。观察蜂可以反复选中同一个好蜜源，所以好的位置在一轮里会被挖多次。",
        "最后扫描 trial。某个蜜源的失败次数超过 limit 就把它整组坐标重新均匀抽取，trial 归零。Karaboga 常用的缺省是 limit 等于蜜源数乘维度。示例取 SN = 20、维度 2，因此 limit = 40。全局最好值单独记下，侦察蜂拆掉当前最好的蜜源时，已经记录的最小值不会被丢掉。"
      ]
    },
    {
      "title": "它不是 Pham 的蜜蜂算法",
      "paragraphs": [
        "人工蜂群没有精英位点，也没有随时间缩小的邻域宽度。搜索尺度来自两只蜜源的坐标差：种群散开时步子长，收到一起时步子自动变短。侦察蜂是唯一的全局重抽。",
        "示例在二维球上跑 70 轮。球函数各维可分，一次改一维正好顺着坐标轴下降。打印的是全程见过的最小函数值，不是最后一代种群的平均值。"
      ],
      "steps": [
        "雇佣蜂对每个蜜源改一个随机坐标，更好才替换。",
        "观察蜂按 1/(1+f) 轮盘赌选择蜜源，再做同样的试探。",
        "trial 超过 limit 的蜜源由侦察蜂在搜索盒里重抽。",
        "用历史最小函数值作为本轮结果。"
      ]
    }
  ],
  "pros": [
    "步长来自个体之差，不用另设一条步长日程。",
    "一对一的贪婪替换不会用一次差的试探覆盖好蜜源。",
    "侦察蜂给了明确的放弃规则，长期不改进的位置会离开。"
  ],
  "cons": [
    "一轮里每个蜜源至少要评价一次，观察蜂阶段还会再评价 SN 次。",
    "一次只动一维，变量强耦合时要很多轮才能把相关的坐标一起挪走。"
  ],
  "pitfalls": [
    {
      "title": "最小化仍按 f 做轮盘赌",
      "detail": "球函数值越大轮盘扇区越大，观察蜂会专挑离原点最远的蜜源。适应度必须用 1/(1+f) 或等价的单调变换。"
    },
    {
      "title": "limit 设得比一轮失败次数还小",
      "detail": "好蜜源在碗底附近很难再改进，trial 会快速累加。limit 太小，侦察蜂会把已经接近最优的蜜源拆掉。"
    }
  ],
  "knobs": [
    {
      "name": "蜜源数 SN",
      "hint": "雇佣蜂和观察蜂的数量都等于 SN。示例用 20。"
    },
    {
      "name": "limit",
      "hint": "连续失败多少次就重抽。常用 SN 乘维度。太小则放弃过早，太大则侦察蜂几乎不出现。"
    }
  ],
  "python": [
    {
      "filename": "abc_sphere.py",
      "caption": "二维球函数，20 个蜜源、70 轮。雇佣蜂和观察蜂各做一维贪婪试探，trial 超过 40 则整组重抽。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(12)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nsn, iters = 20, 70\nlimit = sn * dim\nx = rng.uniform(lo, hi, size=(sn, dim))\nfit = np.array([f(xi) for xi in x])\ntrial = np.zeros(sn, dtype=int)\nbest = float(fit.min())\n\ndef neighbor(i):\n    k = int(rng.integers(0, sn - 1))\n    if k >= i:\n        k += 1\n    j = int(rng.integers(0, dim))\n    phi = float(rng.uniform(-1.0, 1.0))\n    v = x[i].copy()\n    v[j] = x[i, j] + phi * (x[i, j] - x[k, j])\n    return np.clip(v, lo, hi)\n\nfor _cycle in range(iters):\n    for i in range(sn):\n        v = neighbor(i)\n        fv = f(v)\n        if fv < fit[i]:\n            x[i], fit[i], trial[i] = v, fv, 0\n        else:\n            trial[i] += 1\n    fitness = 1.0 / (1.0 + fit)\n    prob = fitness / fitness.sum()\n    for _onlooker in range(sn):\n        i = int(rng.choice(sn, p=prob))\n        v = neighbor(i)\n        fv = f(v)\n        if fv < fit[i]:\n            x[i], fit[i], trial[i] = v, fv, 0\n        else:\n            trial[i] += 1\n    for i in range(sn):\n        if trial[i] > limit:\n            x[i] = rng.uniform(lo, hi, size=dim)\n            fit[i] = f(x[i])\n            trial[i] = 0\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "bees",
    "pso",
    "firefly"
  ],
  "sources": [
    "Karaboga, D., Basturk, B. A powerful and efficient algorithm for numerical function optimization: artificial bee colony (ABC) algorithm. Journal of Global Optimization, 39, 459–471, 2007."
  ]
},
{
  "id": "firefly",
  "name": "萤火虫算法",
  "nameEn": "Firefly Algorithm",
  "summary": "函数值更小的萤火虫更亮。较暗者朝更亮者移动，吸引力随距离平方指数衰减，并加上逐步减小的随机步。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "萤火虫算法",
    "FA",
    "Yang"
  ],
  "principle": [
    {
      "title": "只有更亮才产生吸引",
      "paragraphs": [
        "亮度直接由目标值决定：本页做最小化，所以 $f(x_j)<f(x_i)$ 才说 j 比 i 亮，i 才朝 j 移动。吸引力是 $\\beta_0 \\exp(-\\gamma r_{ij}^2)$，$r_{ij}$ 是两只萤火虫的欧氏距离。$\\beta_0=1$、$\\gamma=1$ 时，距离为 1，吸引力约 0.37；距离为 2，只剩约 0.018。远距离几乎没有拉力。",
        "每一次朝更亮个体移动都叠加 $\\alpha \\varepsilon$，$\\varepsilon$ 是标准正态向量。最亮的那一只没有吸引对象，单独做一次同样尺度的随机游走，否则它会停在初始位置。本代比较用的是代初的位置和函数值，移动量累加后再一起裁回搜索盒。"
      ],
      "formula": {
        "tex": "x_i \\leftarrow x_i + \\beta_0 e^{-\\gamma r_{ij}^2}(x_j-x_i)+\\alpha\\varepsilon",
        "caption": "只对 f(xj) 更小的 j 使用。β0=1，γ=1，ε 为标准正态。α 逐代衰减。"
      }
    },
    {
      "title": "γ=1 时远距离靠的是噪声",
      "paragraphs": [
        "搜索盒半宽是 5，两只随机萤火虫的距离经常大于 3，$\\exp(-r^2)$ 在数值上已经是 0。因此 γ 取 1 且不把距离除以盒宽时，算法前期主要靠 α 高斯步在盒子里游走，两只萤火虫靠近到距离约 1 以后，吸引力才突然变强并把它们拉到一起。",
        "α 若保持常数，最亮的萤火虫每代仍走大约 α 的步子，最好值在碗底附近被噪声反复推开。示例把 α 从 0.8 起每代乘 0.97。80 代之后 α 大约是 0.07，随机步已经小于碗底需要的尺度。一只较暗的萤火虫若同时看见多只更亮者，噪声会加多次，这是按「对每只更亮者各走一步」写下来的结果。"
      ]
    },
    {
      "title": "示例为什么仍然收得拢",
      "paragraphs": [
        "20 只萤火虫、80 代，每代都重新评价。历史最小函数值单独保存，所以某一代最亮个体的随机游走变差时，记录不会跟着变差。球函数只有一个亮点，一旦有萤火虫落进原点附近，附近的同伴会被吸引过去。",
        "两两比较使每一代的代价随种群大小平方增长。种群上百之后，同样的评价预算更适合交给不计算两两距离的粒子群或樽海鞘链。多峰函数上，不同的亮斑会各自吸住附近的萤火虫，这是它和只认一个 g 的粒子群的差别。"
      ]
    }
  ],
  "pros": [
    "亮度就是函数值的序，最小化时不用再设计一条适应度曲线。",
    "吸引力随距离指数衰减，多个亮斑可以同时留住各自附近的个体。",
    "随机步的尺度 α 单独衰减，和吸引力的形状 γ 拆开调节。"
  ],
  "cons": [
    "每一代要做种群规模的平方次比较，个体一多就比粒子群贵。",
    "γ 用原始欧氏距离时，搜索盒一大，吸引力在数值上消失，只剩下随机游走。"
  ],
  "pitfalls": [
    {
      "title": "把更亮定义成函数值更大",
      "detail": "本页最小化。若 f 大的去吸引别人，整群会朝搜索盒的角落跑，球函数的原点反而没人去。"
    },
    {
      "title": "α 不衰减",
      "detail": "最亮个体每代仍加一份标准正态。种群可以很靠近原点，记录下来的最好位置却一直在跳。"
    }
  ],
  "knobs": [
    {
      "name": "γ",
      "hint": "越大，吸引越局部。盒宽远大于 1 又把 γ 设为 1 时，要靠 α 先把个体送到彼此附近。"
    },
    {
      "name": "α 的衰减",
      "hint": "示例从 0.8 每代乘 0.97。衰减太快，个体还没靠近就只剩很小的抖动。"
    }
  ],
  "python": [
    {
      "filename": "firefly_sphere.py",
      "caption": "二维球函数，20 只萤火虫、80 代。β0=1，γ=1，α 从 0.8 每代乘 0.97。更小的函数值更亮。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(13)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 20, 80\nx = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(xi) for xi in x])\nbest = float(fit.min())\nbeta0, gamma = 1.0, 1.0\nalpha = 0.8\nfor _gen in range(iters):\n    old = x.copy()\n    old_fit = fit.copy()\n    for i in range(n):\n        xi = old[i].copy()\n        attracted = False\n        for j in range(n):\n            if old_fit[j] < old_fit[i]:\n                r2 = float(np.sum((old[i] - old[j]) ** 2))\n                beta = beta0 * np.exp(-gamma * r2)\n                xi = xi + beta * (old[j] - xi) + alpha * rng.normal(0.0, 1.0, size=dim)\n                attracted = True\n        if not attracted:\n            xi = xi + alpha * rng.normal(0.0, 1.0, size=dim)\n        x[i] = np.clip(xi, lo, hi)\n    fit = np.array([f(xi) for xi in x])\n    best = min(best, float(fit.min()))\n    alpha *= 0.97\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "cuckoo",
    "bat",
    "flower-pollination"
  ],
  "sources": [
    "Yang, X.-S. Firefly algorithms for multimodal optimization. Stochastic Algorithms: Foundations and Applications, SAGA 2009, Lecture Notes in Computer Science, vol. 5792, pp. 169–178."
  ]
},
{
  "id": "cuckoo",
  "name": "布谷鸟搜索",
  "nameEn": "Cuckoo Search",
  "summary": "用 Mantegna 方法生成 β=1.5 的 Lévy 步，沿当前最优所在的方向放新巢，再替换最差的一小部分巢。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "布谷鸟搜索",
    "CS",
    "cuckoo search"
  ],
  "principle": [
    {
      "title": "Lévy 步沿最优的连线走",
      "paragraphs": [
        "Mantegna 方法用两个正态变量合成重尾步长。β=1.5 时，分子那个正态的标准差是闭式常数 $\\sigma \\approx 0.6966$，分母是标准正态的绝对值再取 $1/\\beta$ 次方。这个常数来自 Γ 函数，不是调出来的步长。步长向量 s 可正可负，重尾意味着大多数步很短，偶尔一步非常长。",
        "新巢写成 $x + \\alpha s \\odot (x - x^\\star)$。差向量 $(x-x^\\star)$ 把步长限制在当前巢和最优巢的连线上，α=0.01 把 Mantegna 的原始尺度拉回到搜索盒能用的大小。s 的符号随机，所以既会朝最优靠，也会跳到最优的另一侧。新巢更优才替换该巢，差的大跳被丢掉。"
      ],
      "formula": {
        "tex": "s=\\frac{u}{|v|^{1/\\beta}},\\quad x\\leftarrow x+\\alpha\\, s\\odot(x-x^\\star)",
        "caption": "β=1.5，u 的标准差为 0.6966，v 为标准正态。α=0.01。x* 是当前最优巢。"
      }
    },
    {
      "title": "再抛弃最差的 pa 部分",
      "paragraphs": [
        "Lévy 飞行做完之后，按函数值找出最差的一部分巢。示例取 pa=0.25，20 个巢里替换 5 个。被抛弃的巢不做另一次 Lévy，而是用两只随机巢的差做有偏重建：原位置加上一个 [0,1] 随机数乘上这两只巢的差，再裁回搜索盒。重建结果更优才写回。",
        "因此最差的巢不是无条件丢掉。全局最优那一只不在这 25% 里面，不会被抛弃。有偏重建让被选中的巢朝着种群里已有的差异方向挪，而不是每次都均匀重抽整个盒子。均匀重抽也可以，但在球函数后段会把已经靠近原点的信息扔掉。"
      ]
    },
    {
      "title": "示例的两段各自做什么",
      "paragraphs": [
        "70 次迭代，每只巢先尝试一次带 0.01 缩放的 Lévy 步，再处理最差的 5 个巢。历史最小函数值在两段都更新。球函数上，短的 Lévy 步沿径向把巢推向原点，偶尔的长跳若落得更近就被留下。",
        "pa 控制的是「多差的巢可以被改掉」，不是温度。它不接受变差的巢。和萤火虫算法相比，这里没有两两距离，全局信息只通过当前最优巢进入 Lévy 方向。"
      ],
      "steps": [
        "用 Mantegna 步沿当前最优方向生成候选巢，更优才替换。",
        "按函数值找出最差的 pa 部分。",
        "用两只随机巢的差做有偏重建，更优才写回。",
        "更新历史最小函数值和对应的最优巢。"
      ]
    }
  ],
  "pros": [
    "重尾步长让大多数迭代留在附近，同时保留偶尔的大跳。",
    "方向乘上 (x-x*) 之后，大跳仍然落在指向最优的直线上，不是无方向的噪声。",
    "差的巢按比例替换，最好的巢不会被 pa 拆掉。"
  ],
  "cons": [
    "α 和搜索盒宽度绑在一起，Mantegna 原步长不乘 0.01 时一跳就出盒。",
    "只有一个最优方向，多峰上所有巢都朝同一个 x* 对齐。"
  ],
  "pitfalls": [
    {
      "title": "Lévy 步不缩放",
      "detail": "β=1.5 的 Mantegna 步经常是几倍到几十倍。不乘 α，候选点几乎总在搜索盒外，裁剪后全部贴在边界上。"
    },
    {
      "title": "按 pa 把最优巢也重抽",
      "detail": "若对每个巢独立抛硬币而不是只动最差的那一部分，当前最好的位置也会被拆掉。历史最优要单独留住。"
    }
  ],
  "knobs": [
    {
      "name": "α",
      "hint": "示例固定 0.01。搜索盒更大时按盒宽同比放大，否则步长相对盒子太小。"
    },
    {
      "name": "pa",
      "hint": "被替换的最差巢比例，示例 0.25。太大则好巢也进入替换名单，太小则差巢一直占着种群。"
    }
  ],
  "python": [
    {
      "filename": "cuckoo_sphere.py",
      "caption": "二维球函数，20 个巢、70 次迭代。Mantegna β=1.5，α=0.01，最差的 25% 用两巢之差有偏重建。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(14)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\ndef levy(size):\n    beta = 1.5\n    sigma = 0.6965745025576967\n    u = rng.normal(0.0, sigma, size=size)\n    v = rng.normal(0.0, 1.0, size=size)\n    return u / (np.abs(v) ** (1.0 / beta) + 1e-16)\n\nn, iters = 20, 70\npa, alpha = 0.25, 0.01\nx = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(xi) for xi in x])\nbi = int(np.argmin(fit))\ngbest = x[bi].copy()\nbest = float(fit[bi])\nfor _gen in range(iters):\n    for i in range(n):\n        step = levy(dim)\n        cand = np.clip(x[i] + alpha * step * (x[i] - gbest), lo, hi)\n        fc = f(cand)\n        if fc < fit[i]:\n            x[i], fit[i] = cand, fc\n    n_bad = max(1, int(round(pa * n)))\n    worst = np.argsort(fit)[-n_bad:]\n    for i in worst:\n        j, k = rng.choice(n, size=2, replace=False)\n        cand = np.clip(x[i] + float(rng.random()) * (x[j] - x[k]), lo, hi)\n        fc = f(cand)\n        if fc < fit[i]:\n            x[i], fit[i] = cand, fc\n    bi = int(np.argmin(fit))\n    if fit[bi] < best:\n        best = float(fit[bi])\n        gbest = x[bi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "flower-pollination",
    "firefly",
    "bat"
  ],
  "sources": [
    "Yang, X.-S., Deb, S. Cuckoo search via Lévy flights. World Congress on Nature & Biologically Inspired Computing, 2009, pp. 210–214."
  ]
},
{
  "id": "bat",
  "name": "蝙蝠算法",
  "nameEn": "Bat Algorithm",
  "summary": "频率把蝙蝠相对当前最优的偏移写进速度，脉冲率触发时改为在最优附近随机走，接受改进后响度下降、脉冲上升。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "蝙蝠算法",
    "BA",
    "Yang"
  ],
  "principle": [
    {
      "title": "频率、速度、位置",
      "paragraphs": [
        "每只蝙蝠有自己的频率、速度、响度 A 和脉冲率 r。频率在本拍抽一次：$f = f_{\\min} + (f_{\\max}-f_{\\min})\\beta$，$\\beta$ 是 [0,1] 的均匀数。速度更新是 $v \\leftarrow v + (x - x^\\star) f$，位置是 $x \\leftarrow x + v$。注意括号里是当前位置减最优，和粒子群里朝 g 拉的符号相反，这一项把蝙蝠从当前最优推开，用来换地方。",
        "示例取 $f_{\\min}=0$、$f_{\\max}=2$。速度若只累加不裁剪，几拍之后就会远大于搜索盒，随后的位置全部贴在边界上。这里把每个速度分量限制在 $\\pm(hi-lo)$，让这一项仍落在盒子量级里。论文原文没有这个上限，它是为了让频率项在裁剪之后还剩移动。"
      ],
      "formula": {
        "tex": "f=f_{\\min}+(f_{\\max}-f_{\\min})\\beta,\\quad v\\leftarrow v+(x-x^\\star)f,\\quad x\\leftarrow x+v",
        "caption": "β 为 [0,1] 均匀随机数。x* 是当前全局最优。示例另把速度裁到盒宽以内。"
      }
    },
    {
      "title": "脉冲率决定要不要改走局部",
      "paragraphs": [
        "若本拍的均匀随机数大于该蝙蝠的脉冲率 r，就放弃刚才的速度步，改在最优附近做随机游走：$x^\\star + \\varepsilon \\bar{A}$。ε 的每个分量在 [-1,1] 上独立抽取，$\\bar{A}$ 是全体蝙蝠当前响度的平均。脉冲率越低，越经常做这次局部游走。",
        "新位置只有在比全局最优更好、并且另一个均匀随机数小于该蝙蝠响度时才接受。接受之后响度乘上 α，脉冲率改写成 $r^0(1-\\exp(-\\gamma t))$。示例里响度从 1 开始，α=0.95，所以每成功一次局部步长大约打九五折；脉冲率的上限 $r^0=0.5$，γ=0.9，随迭代升高，局部游走逐渐变少。变差的候选直接丢掉，蝙蝠留在原处。"
      ]
    },
    {
      "title": "示例为什么靠局部游走下降",
      "paragraphs": [
        "20 只蝙蝠、80 次迭代，初始脉冲率为 0，因此开头几乎每拍都在当前最优周围抽一个边长约为平均响度的小盒。球函数上，这个小盒只要盖住更靠近原点的点，全局最优就被替换，响度随之变小，下一步的盒子更紧。",
        "频率项在脉冲率升高之后才更常留下来。它的符号是离开最优，所以它负责把没被接受的蝙蝠送到别处；真正写下新最优的，是响度控制的那次局部游走。和粒子群相比，这里没有每只蝙蝠自己的历史最优，只有一个全局 x*。"
      ]
    }
  ],
  "pros": [
    "局部步长由响度控制，成功一次就缩小，不用另写退火表。",
    "频率项和局部游走用脉冲率切换，探索和围着最优抽样本是两条不同的更新。",
    "只接受优于全局最优的点，记录单调变好。"
  ],
  "cons": [
    "响度降得快时，局部盒子在到达碗底之前就缩没了。",
    "多数蝙蝠的位置要等全局最优被刷新才改写，种群多样性主要靠没被接受的那些速度步。"
  ],
  "pitfalls": [
    {
      "title": "响度每拍都乘 α，不论是否接受",
      "detail": "原文只在接受新解时降低响度。若每拍都乘，80 代之后步长在数值上成为 0，搜索停在第一次改进附近。"
    },
    {
      "title": "ε 用同一个标量加到所有维",
      "detail": "那次游走只落在对角线方向上。最优若不在这条对角线上，局部步永远碰不到原点。示例对每一维独立抽取 ε。"
    }
  ],
  "knobs": [
    {
      "name": "频率区间",
      "hint": "示例是 [0, 2]。区间过大时，即便有速度上限，频率项也总是顶到上限。"
    },
    {
      "name": "α 与 r^0",
      "hint": "α 越接近 1，响度掉得越慢。r^0 是脉冲率的上限，越大则后期越少做局部游走。"
    }
  ],
  "python": [
    {
      "filename": "bat_sphere.py",
      "caption": "二维球函数，20 只蝙蝠、80 次迭代。频率 [0, 2]，响度从 1 乘 0.95，脉冲率上限 0.5。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(15)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 20, 80\nfmin, fmax = 0.0, 2.0\nx = rng.uniform(lo, hi, size=(n, dim))\nv = np.zeros((n, dim))\nfit = np.array([f(xi) for xi in x])\ngi = int(np.argmin(fit))\ngbest = x[gi].copy()\nbest = float(fit[gi])\nloud = np.ones(n)\nr0 = 0.5\npulse = np.zeros(n)\nalpha, gamma = 0.95, 0.9\nvmax = hi - lo\nfor t in range(iters):\n    for i in range(n):\n        freq = fmin + (fmax - fmin) * float(rng.random())\n        v[i] = v[i] + (x[i] - gbest) * freq\n        v[i] = np.clip(v[i], -vmax, vmax)\n        cand = x[i] + v[i]\n        if float(rng.random()) > pulse[i]:\n            eps = rng.uniform(-1.0, 1.0, size=dim)\n            cand = gbest + eps * float(np.mean(loud))\n        cand = np.clip(cand, lo, hi)\n        fc = f(cand)\n        if fc < best and float(rng.random()) < loud[i]:\n            x[i] = cand\n            fit[i] = fc\n            loud[i] *= alpha\n            pulse[i] = r0 * (1.0 - np.exp(-gamma * (t + 1)))\n            best = fc\n            gbest = cand.copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "pso",
    "firefly",
    "cuckoo"
  ],
  "sources": [
    "Yang, X.-S. A new metaheuristic bat-inspired algorithm. Nature Inspired Cooperative Strategies for Optimization (NICSO 2010), Studies in Computational Intelligence, vol. 284, pp. 65–74."
  ]
},
{
  "id": "gwo",
  "name": "灰狼优化",
  "nameEn": "Grey Wolf Optimizer",
  "summary": "用最好的三只狼估计猎物，其余狼走向这三只狼各自给出的位置的平均，包围系数从 2 收到 0。",
  "family": "群体智能",
  "tasks": [
    "continuous",
    "feature"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "灰狼优化",
    "GWO",
    "Mirjalili"
  ],
  "principle": [
    {
      "title": "三只头狼各给一个点",
      "paragraphs": [
        "按函数值把狼分成 α、β、δ，也就是当前最好、次好和第三好的位置，其余狼是 ω。对每一只头狼单独抽随机向量，计算 $A = 2ar_1 - a$ 和 $C = 2r_2$。A 落在 [-a, a]，C 落在 [0, 2]。由这只头狼给出的位置是头狼坐标减去 A 乘上 |C 乘头狼减当前狼|。",
        "三只头狼给出三个位置之后取平均，再裁回搜索盒。这是本拍这只狼的全部更新，没有额外的速度项。a 从 2 线性降到 0 时，A 的幅度从最多 2 收到 0：前期平均位置可以落在头狼外侧，后期三份指引都贴着头狼，平均后的位置被夹在三只头狼之间。"
      ],
      "formula": {
        "tex": "X_k = X_k^{\\mathrm{lead}} - A_k \\lvert C_k X_k^{\\mathrm{lead}} - X \\rvert",
        "caption": "k 分别对应 α、β、δ。新位置是三个 Xk 的算术平均。a 从 2 降到 0。"
      }
    },
    {
      "title": "头狼的位置要跨代保留",
      "paragraphs": [
        "每一代先用上一代留下的 α、β、δ 移动全群，再按新的函数值重排。若某只狼比 α 更好，原来的 α 降为 β，原来的 β 降为 δ，新位置成为 α。只比 β 好就插到 β，δ 被挤掉。这样三只头狼是见过的前三名位置，不要求它们仍站在当前种群的某个下标上。",
        "若只在当前种群里现找前三名，而这一代全部狼都走差了，头狼的坐标会丢。球函数上后果尤其明显：头狼已经靠近原点，其余狼按 a 仍较大的 A 走出去，下一拍却失去了那个靠近原点的指引。"
      ]
    },
    {
      "title": "示例和特征选择时的差别",
      "paragraphs": [
        "20 只狼、50 次迭代，a 从 2 均匀降到 0。二维球函数上三只头狼会很快排到靠近原点的位置，平均操作把其余狼拉进这个小区域，a 变小之后几乎不再离开。",
        "做特征选择时，常见写法是把每一维连续位置送进 S 形函数，当成「选这个特征」的概率，再在二进制向量上计算分类误差。那是另一层编码。下面的示例不做这个变换，直接在连续球函数上比较三只头狼的平均位置。"
      ]
    }
  ],
  "pros": [
    "只保留前三名作为引力来源，比全体平均更不肯朝差的个体走。",
    "a 从 2 到 0 同时关掉探索，不用再设惯性和脉冲两套参数。",
    "每只狼的更新互相独立，一代之内可以并行。"
  ],
  "cons": [
    "只有三个引力点，它们若早早挤在同一个局部最优里，全群没有别的参考。",
    "C 只放在绝对值里面，不能像差分进化的 F 那样把步长收到任意尺度。"
  ],
  "pitfalls": [
    {
      "title": "a 的终点不是 0",
      "detail": "A 的半宽就是 a。a 停在 1 以上时，后期仍然有 |A|>1 的步子，三只头狼的平均不会收成一个点。"
    },
    {
      "title": "种群少于 3 只还去取 δ",
      "detail": "第三名不存在。至少要 3 只狼，示例用 20 只，初始化时按函数值直接填好 α、β、δ。"
    }
  ],
  "knobs": [
    {
      "name": "a 的日程",
      "hint": "线性从 2 到 0 是原文的选择。前半段降得太快，狼还没散开就只做收缩。"
    },
    {
      "name": "种群大小",
      "hint": "至少 3。更大时前三名更稳，但每代评价次数同比增加。"
    }
  ],
  "python": [
    {
      "filename": "gwo_sphere.py",
      "caption": "二维球函数，20 只狼、50 次迭代。α、β、δ 跨代保留，a 从 2 线性降到 0，新位置是三份指引的平均。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(16)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 20, 50\nx = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(xi) for xi in x])\norder = np.argsort(fit)\nalpha = x[order[0]].copy()\nbeta = x[order[1]].copy()\ndelta = x[order[2]].copy()\nfa = float(fit[order[0]])\nfb = float(fit[order[1]])\nfd = float(fit[order[2]])\nbest = fa\nfor t in range(iters):\n    a = 2.0 - 2.0 * t / (iters - 1)\n    new = np.empty_like(x)\n    for i in range(n):\n        acc = np.zeros(dim)\n        for leader in (alpha, beta, delta):\n            r1 = rng.random(dim)\n            r2 = rng.random(dim)\n            A = 2 * a * r1 - a\n            C = 2 * r2\n            D = np.abs(C * leader - x[i])\n            acc += leader - A * D\n        new[i] = np.clip(acc / 3.0, lo, hi)\n    x = new\n    fit = np.array([f(xi) for xi in x])\n    for i in range(n):\n        val = float(fit[i])\n        if val < fa:\n            delta, fd = beta.copy(), fb\n            beta, fb = alpha.copy(), fa\n            alpha, fa = x[i].copy(), val\n            best = val\n        elif val < fb:\n            delta, fd = beta.copy(), fb\n            beta, fb = x[i].copy(), val\n        elif val < fd:\n            delta, fd = x[i].copy(), val\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "woa",
    "pso",
    "harris-hawks"
  ],
  "sources": [
    "Mirjalili, S., Mirjalili, S. M., Lewis, A. Grey wolf optimizer. Advances in Engineering Software, 69, 46–61, 2014."
  ]
},
{
  "id": "woa",
  "name": "鲸鱼优化算法",
  "nameEn": "Whale Optimization Algorithm",
  "summary": "每只鲸鱼用一个随机数在包围当前最优、跟随随机同伴和对数螺旋三种位置更新之间切换。",
  "family": "群体智能",
  "tasks": [
    "continuous",
    "feature"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "鲸鱼优化",
    "WOA"
  ],
  "principle": [
    {
      "title": "同一个 A 决定收还是放",
      "paragraphs": [
        "系数 a 从 2 线性降到 0。每只鲸鱼抽一个标量随机数，得到标量 $A = 2ar - a$，于是 A 落在 [-a, a]，再抽 $C = 2r_2$。另抽一个开关 p。p<0.5 且 |A|<1 时，鲸鱼包围当前最优：$x^\\star - A|C x^\\star - x|$。p<0.5 且 |A|≥1 时，公式里的最优换成种群里随机的另一只鲸鱼，这一步是探索。",
        "A 和 C 在这只鲸鱼的所有维度上共用同一个标量，不逐维重抽。因此 |A|<1 是一次整体判断，不会出现「这一维在收缩、那一维在追随机鲸鱼」。a>1 的前半段 |A| 才可能不小于 1；a 降到 1 以下之后，p<0.5 的分支只剩包围最优。"
      ],
      "formula": {
        "tex": "A=2ar-a,\\quad x\\leftarrow x^\\star-A\\lvert C x^\\star-x\\rvert",
        "caption": "p<0.5 且 |A|<1 时用当前最优。|A|≥1 时把 x* 换成随机鲸鱼。"
      }
    },
    {
      "title": "另一半迭代走对数螺旋",
      "paragraphs": [
        "p≥0.5 时不看 A，改为 $D e^{bl}\\cos(2\\pi l) + x^\\star$，其中 $D=|x^\\star-x|$ 逐维取绝对值，b=1，l 在 [-1, 1] 上均匀抽取。指数 $e^{bl}$ 在 l 为负时小于 1，鲸鱼落在离最优更近的一圈；l 为正时大于 1，落在更外的一圈。余弦决定这一圈的方向。",
        "新位置统一裁回搜索盒。一代之内所有鲸鱼都参照同一代开始时的最优和同伴，算完再一起评价，更好的位置替换最优。这避免了同一代里前面的鲸鱼先改写种群、后面的鲸鱼追着一个已经移动的同伴。"
      ],
      "formula": {
        "tex": "x \\leftarrow \\lvert x^\\star-x\\rvert e^{b l}\\cos(2\\pi l)+x^\\star",
        "caption": "p≥0.5 时使用。b=1，l 为 [-1,1] 均匀随机数。"
      }
    },
    {
      "title": "示例和二值特征选择",
      "paragraphs": [
        "20 只鲸鱼、60 次迭代。球函数的最优在原点，包围分支把鲸鱼按比例拉向当前最好的点，螺旋分支在它周围抽一圈。a 后半段降到 1 以下之后，随机鲸鱼分支消失，种群只剩包围和螺旋。",
        "特征选择里的常见做法是把连续坐标经过 S 形函数变成选中概率，评价的是特征子集而不是球函数。示例不引入分类数据，只检验这三种位置更新在连续最小化上是否把函数值降下去。"
      ]
    }
  ],
  "pros": [
    "探索和开发由 |A| 和 p 两个清晰的开关切开，读代码就能对上论文的分支。",
    "螺旋的半径随 |x*-x| 变化，靠近最优之后圈自动变小。",
    "a 的日程和灰狼优化相同，两种算法可以放在同一条参数习惯下比较。"
  ],
  "cons": [
    "p 固定为 0.5 的公平硬币，螺旋和包围的次数不能按阶段调整。",
    "只有一个当前最优，它若停在错误的峰上，包围和螺旋都围着那个峰转。"
  ],
  "pitfalls": [
    {
      "title": "l 只在 [0, 1] 里抽",
      "detail": "此时 e^{bl} 总是不小于 1，螺旋只向外。原文 l 在 [-1, 1]，向内和向外的圈都要有。"
    },
    {
      "title": "把 |A| 当成向量范数",
      "detail": "标量 A 的绝对值小于 1，才是「整只鲸鱼进入包围」。用向量的欧氏范数会改变前半段探索所占的比例。"
    }
  ],
  "knobs": [
    {
      "name": "a 的日程",
      "hint": "从 2 线性到 0。它同时决定 |A|≥1 的探索还能持续多久。"
    },
    {
      "name": "b 与 p 的阈值",
      "hint": "b=1 固定螺旋的松紧，p 的阈值 0.5 决定有多少鲸鱼走螺旋而不是走 A 的两个分支。"
    }
  ],
  "python": [
    {
      "filename": "woa_sphere.py",
      "caption": "二维球函数，20 只鲸鱼、60 次迭代。a 从 2 降到 0，p<0.5 时按 |A| 包围最优或跟随随机鲸鱼，否则走 b=1 的对数螺旋。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(17)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 20, 60\nx = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(xi) for xi in x])\ngi = int(np.argmin(fit))\ngbest = x[gi].copy()\nbest = float(fit[gi])\nb = 1.0\nfor t in range(iters):\n    a = 2.0 - 2.0 * t / (iters - 1)\n    new = np.empty_like(x)\n    for i in range(n):\n        A = 2 * a * float(rng.random()) - a\n        C = 2 * float(rng.random())\n        p = float(rng.random())\n        if p < 0.5 and abs(A) < 1.0:\n            D = np.abs(C * gbest - x[i])\n            new[i] = gbest - A * D\n        elif p < 0.5:\n            j = int(rng.integers(0, n))\n            Xr = x[j]\n            D = np.abs(C * Xr - x[i])\n            new[i] = Xr - A * D\n        else:\n            D = np.abs(gbest - x[i])\n            l = float(rng.uniform(-1.0, 1.0))\n            new[i] = D * np.exp(b * l) * np.cos(2 * np.pi * l) + gbest\n    x = np.clip(new, lo, hi)\n    fit = np.array([f(xi) for xi in x])\n    gi = int(np.argmin(fit))\n    if fit[gi] < best:\n        best = float(fit[gi])\n        gbest = x[gi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gwo",
    "salp",
    "moth-flame"
  ],
  "sources": [
    "Mirjalili, S., Lewis, A. The whale optimization algorithm. Advances in Engineering Software, 95, 51–67, 2016."
  ]
},
{
  "id": "flower-pollination",
  "name": "花朵授粉算法",
  "nameEn": "Flower Pollination Algorithm",
  "summary": "以概率 0.8 用 Lévy 步朝当前最优做全局授粉，否则在两朵随机花之间做小步局部授粉，更优才留下。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "花朵授粉",
    "FPA",
    "Yang"
  ],
  "principle": [
    {
      "title": "全局授粉是一次带重尾的凸组合",
      "paragraphs": [
        "开关 p=0.8。均匀随机数小于 p 时走全局：$x \\leftarrow x + L \\odot (x^\\star - x)$，也就是 $x \\leftarrow (1-L)\\odot x + L\\odot x^\\star$。L 的每一维由 Mantegna 方法独立抽取，β=1.5，标准差和布谷鸟搜索里同一个 0.6966。L 接近 1 时新位置接近当前最优，L 接近 0 时几乎不动，L 远大于 1 时会冲到最优的另一侧很远。",
        "局部授粉不看最优：再抽两朵花 j 和 k，以及一个 [0,1] 的标量 ε，新位置是 x 加上 ε 乘上这两朵花的差。差向量短时这一步就是邻域微调。两种新位置都裁回搜索盒，而且只有函数值更小才替换原花。变差的 Lévy 大跳不会覆盖已经找到的好位置。"
      ],
      "formula": {
        "tex": "x \\leftarrow x + L\\odot(x^\\star-x)",
        "caption": "全局分支，概率 0.8。L 为 β=1.5 的 Mantegna 向量。局部分支是 x+ε(xj-xk)。"
      }
    },
    {
      "title": "贪婪替换是收拢的原因",
      "paragraphs": [
        "不带缩放的 Mantegna 步经常远大于 1。若无条件接受，花朵会被打出搜索盒再裁到边界。示例保留 Yang 原文的贪婪规则：新解更好才写入。于是全局分支实际上是在「沿最优方向的重尾扰动」里挑改进，局部分支在种群内部的差异上挑改进。",
        "p 不是退火温度，全程固定 0.8。因此即使到了后期，仍有大约两成的花做局部差分，八成去试 Lévy。球函数后期最优已经靠近原点，全局分支里那些 L 落在 (0, 2) 附近的步会落在更靠近原点的位置上，被贪婪规则留下。"
      ]
    },
    {
      "title": "示例和布谷鸟搜索的差别",
      "paragraphs": [
        "20 朵花、70 次迭代。全局步不乘 0.01，靠贪婪规则过滤过长的跳跃；布谷鸟搜索则把同样的 Mantegna 步乘上 0.01，并且另有抛弃最差巢的一步。花朵授粉没有第二段抛弃，多样性只来自没被接受的那些尝试和局部差分。",
        "局部授粉的两朵花允许和当前这朵重复下标以外的任意组合，差向量可以为零。那时这一步不移动。打印的仍是全程最小函数值。"
      ]
    }
  ],
  "pros": [
    "全局和局部是一次硬币决定的两个公式，没有第三套速度状态。",
    "贪婪替换让未缩放的 Lévy 步也可以用，过冲的候选会被丢掉。",
    "局部步使用花与花的差，尺度随种群收拢自动变小。"
  ],
  "cons": [
    "p 固定之后，不能在后期自动减少全局大跳的比例。",
    "所有全局步都指向同一个最优，多峰时其他花瓣上的信息进不了这个方向。"
  ],
  "pitfalls": [
    {
      "title": "Lévy 大跳无条件接受",
      "detail": "Mantegna 步的重尾会把花朵打到边界。原文在新解和旧解之间留更好的那一个，这一步不能省。"
    },
    {
      "title": "局部授粉误用最优的差",
      "detail": "x+ε(x*-x) 只是全局公式的一个特例。局部分支必须是两朵随机花的差，否则没有花间的混合。"
    }
  ],
  "knobs": [
    {
      "name": "开关 p",
      "hint": "全局分支的概率，原文常用 0.8。降到 0.5 以下时，算法更像随机差分，较少直接朝最优跳。"
    },
    {
      "name": "Lévy 的 β",
      "hint": "1.5 是和布谷鸟搜索相同的缺省。β 越接近 2，步长越接近正态，大跳变少。"
    }
  ],
  "python": [
    {
      "filename": "flower_pollination_sphere.py",
      "caption": "二维球函数，20 朵花、70 次迭代。概率 0.8 走未缩放的 Mantegna 全局步，否则走两朵花的局部差分，更优才替换。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(18)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\ndef levy(size):\n    beta = 1.5\n    sigma = 0.6965745025576967\n    u = rng.normal(0.0, sigma, size=size)\n    v = rng.normal(0.0, 1.0, size=size)\n    return u / (np.abs(v) ** (1.0 / beta) + 1e-16)\n\nn, iters = 20, 70\np_switch = 0.8\nx = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(xi) for xi in x])\ngi = int(np.argmin(fit))\ngbest = x[gi].copy()\nbest = float(fit[gi])\nfor _gen in range(iters):\n    for i in range(n):\n        if float(rng.random()) < p_switch:\n            L = levy(dim)\n            cand = x[i] + L * (gbest - x[i])\n        else:\n            j, k = rng.choice(n, size=2, replace=False)\n            eps = float(rng.random())\n            cand = x[i] + eps * (x[j] - x[k])\n        cand = np.clip(cand, lo, hi)\n        fc = f(cand)\n        if fc < fit[i]:\n            x[i], fit[i] = cand, fc\n            if fc < best:\n                best = fc\n                gbest = cand.copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "cuckoo",
    "firefly",
    "bees"
  ],
  "sources": [
    "Yang, X.-S. Flower pollination algorithm for global optimization. Unconventional Computation and Natural Computation, Lecture Notes in Computer Science, vol. 7445, pp. 240–249, 2012."
  ]
},
{
  "id": "moth-flame",
  "name": "飞蛾扑火优化",
  "nameEn": "Moth-Flame Optimization",
  "summary": "火焰是按优劣排序的历史最好位置，蛾绕对应的火焰做对数螺旋，火焰支数从种群大小减到 1。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "飞蛾扑火",
    "MFO"
  ],
  "principle": [
    {
      "title": "蛾和火焰是两套位置",
      "paragraphs": [
        "蛾是当前正在飞的点，火焰是到目前为止保留下来的好位置，按函数值从好到差排好。两者数量相同。第 i 只蛾（从最好的那一端数）绕第 i 支火焰飞；当火焰支数已经减到比 i 还少时，这只蛾改绕最后一支还留着的火焰，也就是当前允许使用的最差那支，前面的更好火焰只留给编号更靠前的蛾。",
        "螺旋和鲸鱼算法同一族：$D=|F-M|$ 逐维取绝对值，新位置是 $D e^{bt}\\cos(2\\pi t)+F$，b=1。示例把 t 抽成 [-1, 1] 上的均匀数。t 为负时 $e^{bt}<1$，蛾落在离火焰更近的地方；t 为正时落到更远的一圈。余弦的符号决定落在火焰的哪一侧。"
      ],
      "formula": {
        "tex": "M \\leftarrow \\lvert F-M\\rvert e^{b t}\\cos(2\\pi t)+F",
        "caption": "b=1，t 在 [-1,1]。F 是分配给这只蛾的那支火焰，不是始终用全局最优。"
      }
    },
    {
      "title": "火焰支数下降，存档用合并截断",
      "paragraphs": [
        "火焰支数从种群大小 N 线性四舍五入降到 1。最后一代表所有蛾都绕同几支、最终只绕最好的那一支。若支数不降，每只蛾始终绕着不同的火焰，种群不会集中到已知最好的位置上。",
        "飞完要重新评价，再把本代的蛾和上一代的火焰上下拼在一起，按函数值留下最好的 N 个作为新火焰。因此一只飞差了的蛾不会覆盖掉已经存档的好火焰。历史最小函数值就是新火焰名单里的第一个。这一步是精英存档，不是对当前蛾重新排序就算完。"
      ]
    },
    {
      "title": "示例在球上怎么收",
      "paragraphs": [
        "20 只蛾、70 次迭代，初始火焰就是初始蛾按函数值排序的结果。球函数上，最好的火焰比其他火焰更靠近原点，编号靠前的蛾绕着它取样；t 取到负值时新位置比原来的距离更短，合并之后火焰名单被这些更近的点刷新。",
        "t 的区间若改成随迭代从 [-1, 1] 扩到 [-2, 1]，负半轴更长，落到火焰近旁的比例会更高。示例按固定区间 [-1, 1] 抽样，收拢主要靠火焰支数减少和精英合并，而不是靠把 t 的上界往下压。"
      ]
    }
  ],
  "pros": [
    "火焰存档和当前蛾分开，差的一代不会忘掉以前的好位置。",
    "火焰支数单调减少，后期强制所有蛾使用最好的火焰。",
    "螺旋半径正比于当前到火焰的距离，靠近之后步子变短。"
  ],
  "cons": [
    "每代都要合并排序，实现比只维护一个全局最优更长。",
    "t 固定在 [-1, 1] 时，有一半左右的螺旋落在火焰外侧，要靠存档把外侧的点滤掉。"
  ],
  "pitfalls": [
    {
      "title": "用本代蛾直接覆盖火焰",
      "detail": "飞出去的蛾若立刻成为下一支火焰，存档里的好位置就丢了。必须把旧火焰和新蛾合并后再截断。"
    },
    {
      "title": "火焰支数一直等于 N",
      "detail": "每只蛾守着自己的火焰打转，最好的那支火焰吸引不到后半群。支数要按迭代从 N 降到 1。"
    }
  ],
  "knobs": [
    {
      "name": "火焰支数日程",
      "hint": "从 N 线性降到 1。降得太快时，早期就只剩一支火焰，探索被掐掉。"
    },
    {
      "name": "b 与 t 的范围",
      "hint": "b=1。t 在 [-1, 1] 时向内和向外的圈都有；只取正数会一直向外。"
    }
  ],
  "python": [
    {
      "filename": "moth_flame_sphere.py",
      "caption": "二维球函数，20 只蛾、70 次迭代。螺旋参数 t 在 [-1,1]，b=1，火焰数从 20 降到 1，新旧位置合并后保留最好的 20 个。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(19)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 20, 70\nmoths = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(m) for m in moths])\norder = np.argsort(fit)\nflames = moths[order].copy()\nflame_fit = fit[order].copy()\nbest = float(flame_fit[0])\nfor t in range(iters):\n    fn = max(1, int(round(n - t * (n - 1) / (iters - 1))))\n    new = np.empty_like(moths)\n    for i in range(n):\n        fi = i if i < fn else fn - 1\n        dist = np.abs(flames[fi] - moths[i])\n        tt = float(rng.uniform(-1.0, 1.0))\n        new[i] = dist * np.exp(tt) * np.cos(2 * np.pi * tt) + flames[fi]\n    moths = np.clip(new, lo, hi)\n    fit = np.array([f(m) for m in moths])\n    combined_x = np.vstack([moths, flames])\n    combined_f = np.concatenate([fit, flame_fit])\n    order = np.argsort(combined_f)[:n]\n    flames = combined_x[order].copy()\n    flame_fit = combined_f[order].copy()\n    best = float(flame_fit[0])\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gwo",
    "woa",
    "harris-hawks"
  ],
  "sources": [
    "Mirjalili, S. Moth-flame optimization algorithm: A novel nature-inspired heuristic paradigm. Knowledge-Based Systems, 89, 228–249, 2015."
  ]
},
{
  "id": "harris-hawks",
  "name": "哈里斯鹰优化",
  "nameEn": "Harris Hawks Optimization",
  "summary": "逃逸能量的绝对值不小于 1 时在鹰群中探索，小于 1 时按随机数和能量做软围捕或硬围捕，俯冲分支带 Lévy 步。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "哈里斯鹰",
    "HHO"
  ],
  "principle": [
    {
      "title": "能量先决定探索还是围捕",
      "paragraphs": [
        "每只鹰、每一代单独抽 $E_0\\in[-1,1]$，再乘上还剩多少迭代：$E = 2 E_0 (1-t/T)$。|E|≥1 走探索，|E|<1 走围捕。E 的符号留在后面的乘法里，分支只看绝对值。迭代过半之后 |E| 的上界小于 1，探索分支自然消失。",
        "探索有两个式子，由均匀数 q 选择。q≥0.5 时朝一只随机鹰跳：$x_{\\mathrm{rand}} - r_1 |x_{\\mathrm{rand}} - 2 r_2 x|$。q<0.5 时用兔子（当前最优）和鹰群平均位置：$ (x^\\star - x_m) - r_3 (lo + r_4 (hi-lo)) $。后一项是搜索盒里的随机点，用来把鹰重新撒开。"
      ],
      "formula": {
        "tex": "E=2 E_0 (1-t/T),\\quad E_0\\in[-1,1]",
        "caption": "|E|≥1 探索，|E|<1 进入下面四种围捕。兔子位置就是当前最优。"
      }
    },
    {
      "title": "围捕再按 r 和 |E| 分成四支",
      "paragraphs": [
        "r 是 [0,1] 的均匀数，用来表示这一拍猎物是否还有机会挣开。r≥0.5 且 |E|≥0.5 是软围捕：$x^\\star - x - E|J x^\\star - x|$，其中 $J=2(1-r_J)$ 是猎物的随机跳跃强度。r≥0.5 且 |E|<0.5 是硬围捕：$x^\\star - E|x^\\star - x|$，直接按能量比例靠近兔子。",
        "r<0.5 时在围捕上再加一次快速俯冲。先按软或硬的式子得到 Y；硬的那一支用平均位置 $x_m$ 代替当前鹰。再令 $Z = Y + S \\odot \\mathrm{Levy}$，S 的分量是 [0,1] 均匀数，Levy 用 β=1.5 的 Mantegna 步。Y 和 Z 都裁回搜索盒，留下函数值更小的一个。因此 Lévy 步只会在它真的更近时被采用。"
      ]
    },
    {
      "title": "示例里能量日程怎样切阶段",
      "paragraphs": [
        "20 只鹰、60 次迭代。前半段 |E| 仍可能不小于 1，随机鹰和搜索盒重撒都还在；后半段只剩四种围捕，硬围捕和带 Lévy 的俯冲把位置收到兔子附近。兔子在每代结束时更新为种群里更好的位置。",
        "球函数没有局部最优，软围捕里那次反射式的位移偶尔会把鹰扔到原点另一侧，裁剪和下一拍的硬围捕会把它拉回来。打印的是见过的最小函数值，不是最后一只鹰的位置。"
      ]
    }
  ],
  "pros": [
    "探索会随 |E| 的上界自动结束，不用手调一个单独的切换代数。",
    "软、硬和是否俯冲是四个互斥分支，每只鹰每拍只走一支。",
    "俯冲在 Y 和 Z 之间留更好的，Lévy 大跳不会无条件覆盖。"
  ],
  "cons": [
    "分支多，实现时容易把 |E| 的阈值和 r 的阈值写反。",
    "兔子只有一个，多峰问题上四支围捕都围着同一个点。"
  ],
  "pitfalls": [
    {
      "title": "E0 只抽一次并全程复用",
      "detail": "能量的随机符号和幅度应按鹰、按代重抽。固定 E0 会让有的鹰永远探索、有的鹰永远围捕。"
    },
    {
      "title": "俯冲无条件采用 Z",
      "detail": "Mantegna 步可以比 Y 离兔子更远。必须比较 Y 和 Z 的函数值，只留更小的那个。"
    }
  ],
  "knobs": [
    {
      "name": "能量的线性因子",
      "hint": "2(1-t/T) 决定 |E| 何时降到 1 以下。改成更陡的曲线会提前进入围捕。"
    },
    {
      "name": "Lévy 的 β",
      "hint": "俯冲用 1.5。它只出现在 r<0.5 的两支里，不影响软、硬围捕的主公式。"
    }
  ],
  "python": [
    {
      "filename": "harris_hawks_sphere.py",
      "caption": "二维球函数，20 只鹰、60 次迭代。E0 在 [-1,1]，|E|≥1 探索；围捕按 r 与 |E| 分软硬，俯冲在 Lévy 候选和原候选里留更小的。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(20)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\ndef levy(size):\n    beta = 1.5\n    sigma = 0.6965745025576967\n    u = rng.normal(0.0, sigma, size=size)\n    v = rng.normal(0.0, 1.0, size=size)\n    return u / (np.abs(v) ** (1.0 / beta) + 1e-16)\n\nn, iters = 20, 60\nx = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(xi) for xi in x])\ngi = int(np.argmin(fit))\ngbest = x[gi].copy()\nbest = float(fit[gi])\nfor t in range(iters):\n    xm = x.mean(axis=0)\n    new = np.empty_like(x)\n    for i in range(n):\n        E0 = float(rng.uniform(-1.0, 1.0))\n        E = 2 * E0 * (1 - t / iters)\n        if abs(E) >= 1.0:\n            q = float(rng.random())\n            if q >= 0.5:\n                j = int(rng.integers(0, n))\n                r1 = float(rng.random())\n                r2 = float(rng.random())\n                new[i] = x[j] - r1 * np.abs(x[j] - 2 * r2 * x[i])\n            else:\n                r3 = rng.random(dim)\n                r4 = rng.random(dim)\n                new[i] = (gbest - xm) - r3 * (lo + r4 * (hi - lo))\n        else:\n            r = float(rng.random())\n            J = 2 * (1 - float(rng.random()))\n            if r >= 0.5 and abs(E) >= 0.5:\n                new[i] = (gbest - x[i]) - E * np.abs(J * gbest - x[i])\n            elif r >= 0.5:\n                new[i] = gbest - E * np.abs(gbest - x[i])\n            else:\n                if abs(E) >= 0.5:\n                    Y = gbest - E * np.abs(J * gbest - x[i])\n                else:\n                    Y = gbest - E * np.abs(J * gbest - xm)\n                Z = Y + rng.random(dim) * levy(dim)\n                Y = np.clip(Y, lo, hi)\n                Z = np.clip(Z, lo, hi)\n                new[i] = Y if f(Y) <= f(Z) else Z\n    x = np.clip(new, lo, hi)\n    fit = np.array([f(xi) for xi in x])\n    gi = int(np.argmin(fit))\n    if fit[gi] < best:\n        best = float(fit[gi])\n        gbest = x[gi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "gwo",
    "slime-mould",
    "moth-flame"
  ],
  "sources": [
    "Heidari, A. A., Mirjalili, S., Faris, H., Aljarah, I., Mafarja, M., Chen, H. Harris hawks optimization: Algorithm and applications. Future Generation Computer Systems, 97, 849–872, 2019."
  ]
},
{
  "id": "slime-mould",
  "name": "黏菌算法",
  "nameEn": "Slime Mould Algorithm",
  "summary": "较好的一半个体用对数权重靠近当前最优，其余时候把位置乘上从 1 降到 0 的系数，另有 0.03 的概率整组重抽。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "黏菌算法",
    "SMA"
  ],
  "principle": [
    {
      "title": "三个互斥的位置公式",
      "paragraphs": [
        "参数 z=0.03。对每个个体先抽一个均匀数，小于 z 就把位置在搜索盒里整个重抽，这一支和当前最优无关。否则计算 $p=\\tanh(|f-f^\\star|)$。f 离历史最优越远，p 越接近 1。再抽一个均匀数，小于 p 时走加权差分，否则走收缩。",
        "加权差分是 $x^\\star + v_b \\odot (W \\odot x_A - x_B)$。A、B 是两只随机个体。$v_b$ 的每个分量在 [-a, a] 上均匀抽取，而 $a=\\operatorname{arctanh}\\!\\left(1-(t+1)/T\\right)$，迭代开始时接近 $\\operatorname{arctanh}(1)$ 的大正数，结束时变为 0。自变量在送到反双曲正切之前裁到 (-1, 1) 内部，避免两端无穷大。收缩分支是 $x \\leftarrow v_c x$，标量 $v_c$ 从 1 线性降到 0。"
      ],
      "formula": {
        "tex": "x\\leftarrow x^\\star+v_b\\odot(W\\odot x_A-x_B)",
        "caption": "仅当随机数不小于 z 且小于 p 时使用。另一支是 x←vc x，vc 从 1 线性降到 0。"
      }
    },
    {
      "title": "权重只抬高较好的一半",
      "paragraphs": [
        "先按函数值从小到大排序。较好的一半，权重是 $1 + r\\log_{10}\\big(1+(f_i-f_{\\mathrm{best}})/(f_{\\mathrm{worst}}-f_{\\mathrm{best}})\\big)$，r 逐维均匀抽取。最好的那一个分子是 0，权重就是 1；同在前一半里、但更靠近中位的个体，对数项更大，权重略高于 1。较差的一半权重固定为 1，不再减去对数项。",
        "分母用最差值和最好值之差的绝对值再加一个很小的数，避免全体已经重合时出现除零或对数里的负数。这个权重乘在随机个体 x_A 上，不乘在当前最优上，所以它改变的是差分的长度，不是最优本身的位置。"
      ]
    },
    {
      "title": "球函数上收缩项会朝原点走",
      "paragraphs": [
        "收缩分支 $x \\leftarrow v_c x$ 把没被选去加权差分、也没被重抽的个体按比例拉向坐标原点。球函数的最优恰好就是原点，所以这一项在本例里占了便宜：最后一拍 $v_c=0$ 时，走上这一支的个体会直接变成 0。作者公开的程序里常把 $v_c$ 抽成 $[-b, b]$ 上的随机向量，b 才是从 1 降到 0 的那个数；示例按论文正文，把 $v_c$ 用作从 1 降到 0 的标量。",
        "换一个最优不在原点的函数，这一项只是把个体拉向坐标原点，不再自动落到最优。那时主要靠 z 重抽和加权差分。读这个示例的最终函数值时，要记住球函数和收缩项的方向是重合的。"
      ]
    }
  ],
  "pros": [
    "重抽、追踪最优和比例收缩三条更新互斥，每个个体每拍只走一条。",
    "p 用函数值差距的双曲正切，差的个体更常去追踪最优，好的个体更常收缩。",
    "权重用对数压过，前一半内部的差别不会被放大成数量级。"
  ],
  "cons": [
    "收缩项指向坐标原点，最优不在原点时这是偏差，不是搜索。",
    "a 用反双曲正切，日程末端必须裁剪自变量，否则出现无穷大步长。"
  ],
  "pitfalls": [
    {
      "title": "在球函数上把非常小的结果当成通用收敛速度",
      "detail": "vc 降到 0 时收缩分支直接给出原点。要换最优不在原点的函数再看加权差分是否真的在跟踪。"
    },
    {
      "title": "较差的一半也用 1 加对数",
      "detail": "排序后的后一半应保持权重 1。前后一半都加同一项时，权重不再区分好坏。"
    }
  ],
  "knobs": [
    {
      "name": "z",
      "hint": "整组重抽的概率，示例 0.03。过大则种群反复被随机位置冲掉。"
    },
    {
      "name": "vc 的终点",
      "hint": "线性降到 0 是正文公式。若改成对称随机向量，就不再每拍都朝原点收缩。"
    }
  ],
  "python": [
    {
      "filename": "slime_mould_sphere.py",
      "caption": "二维球函数，20 个个体、60 次迭代。z=0.03，权重只抬高较好的一半，vc 从 1 线性降到 0。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(21)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 20, 60\nz = 0.03\nx = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(xi) for xi in x])\nbest = float(fit.min())\ngbest = x[int(np.argmin(fit))].copy()\nfor t in range(iters):\n    arg = float(np.clip(1.0 - (t + 1) / iters, -0.999999, 0.999999))\n    a = float(np.arctanh(arg))\n    vb = rng.uniform(-a, a, size=dim)\n    vc = 1.0 - t / (iters - 1)\n    order = np.argsort(fit)\n    bF = float(fit[order[0]])\n    wF = float(fit[order[-1]])\n    denom = (wF - bF) + 1e-12\n    W = np.ones((n, dim))\n    half = n // 2\n    for rank, i in enumerate(order):\n        if rank < half:\n            logterm = np.log10((fit[i] - bF) / denom + 1.0)\n            W[i] = 1.0 + rng.random(dim) * logterm\n    new = np.empty_like(x)\n    for i in range(n):\n        if float(rng.random()) < z:\n            new[i] = rng.uniform(lo, hi, size=dim)\n        else:\n            p = float(np.tanh(abs(fit[i] - best)))\n            if float(rng.random()) < p:\n                ia, ib = rng.choice(n, size=2, replace=False)\n                new[i] = gbest + vb * (W[i] * x[ia] - x[ib])\n            else:\n                new[i] = vc * x[i]\n    x = np.clip(new, lo, hi)\n    fit = np.array([f(xi) for xi in x])\n    gi = int(np.argmin(fit))\n    if fit[gi] < best:\n        best = float(fit[gi])\n        gbest = x[gi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "salp",
    "harris-hawks",
    "woa"
  ],
  "sources": [
    "Li, S., Chen, H., Wang, M., Heidari, A. A., Mirjalili, S. Slime mould algorithm: A new method for stochastic optimization. Future Generation Computer Systems, 111, 300–323, 2020."
  ]
},
{
  "id": "salp",
  "name": "樽海鞘群算法",
  "nameEn": "Salp Swarm Algorithm",
  "summary": "链首围绕食物源按指数衰减的系数跳动，后面每一只只和前一只取平均，整条链被领导者拖着走。",
  "family": "群体智能",
  "tasks": [
    "continuous",
    "large"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "樽海鞘群",
    "SSA",
    "salp"
  ],
  "principle": [
    {
      "title": "只有链首使用食物源",
      "paragraphs": [
        "食物源是当前最优位置。系数 $c_1 = 2\\exp(-(4t/T)^2)$ 在 t=0 时等于 2，然后按平方指数迅速变小，后半段已经接近 0。对每一个坐标单独抽 $c_2, c_3\\in[0,1]$。$c_3<0.5$ 时该坐标写成食物源加上 $c_1((hi-lo)c_2+lo)$，否则改成减去同一项。",
        "$(hi-lo)c_2+lo$ 正好均匀落在搜索盒 $[lo, hi]$ 里，再乘上 $c_1$ 之后早期可以跳出食物源一整个盒的距离，后期乘数接近 0，领导者就停在食物源上。更新完该坐标立刻裁回搜索盒。论文正文里领导者是链上的第一只，后面的都是跟随者；有的公开程序把前一半都写成领导者，那是另一个实现，示例不采用。"
      ],
      "formula": {
        "tex": "c_1=2\\exp(-(4t/T)^2)",
        "caption": "c3<0.5 时 x←食物源+c1((hi-lo)c2+lo)，否则改为减。跟随者不用这个公式。"
      }
    },
    {
      "title": "跟随者只做相邻平均",
      "paragraphs": [
        "从第二只开始，新位置是自己和前一只的算术平均，前一只用的是本代已经更新过的坐标，所以平均是顺着链传递的。第一只跳到食物源附近之后，第二只要花若干代才能靠过去，更后面的更慢。链因此拉成一条尾巴，而不是全体同时贴到食物源上。",
        "平均不会产生新的随机方向。探索几乎全在领导者的 c1 跳跃里，跟随者负责把已经找到的位置沿链留一份副本。某一只跟随者若比食物源更好，下一拍它就成为新的食物源，领导者改绕它跳。"
      ],
      "formula": {
        "tex": "x_i \\leftarrow (x_i + x_{i-1})/2",
        "caption": "i 从第二只算起。x_{i-1} 用本代已经写回的位置。"
      }
    },
    {
      "title": "示例的规模特征",
      "paragraphs": [
        "20 只樽海鞘、60 次迭代，二维球函数。c1 在中段已经很小，领导者围绕当前最好的点做越来越小的加减，跟随者逐代减半它们和前一只的差距，整条链收到原点附近。",
        "每代的运算是每个坐标常数时间，总成本和个体数乘维度成正比，没有两两相互作用。维度升高时不会多出一个距离矩阵，这是它和萤火虫算法不同、可以标成大规模连续优化的原因。跟随者公式不随维度改变。"
      ]
    }
  ],
  "pros": [
    "参数几乎只有 c1 的指数日程，没有学习因子和响度。",
    "跟随者是相邻平均，实现短，也便于看出种群为什么排成一条链。",
    "每代代价随维度线性增长，不计算个体之间的距离。"
  ],
  "cons": [
    "跟随者没有自己的随机探索，链尾要等很多代才靠近食物源。",
    "c1 下降很快，前期若没碰到好的食物源，后期领导者只在当前点附近小跳。"
  ],
  "pitfalls": [
    {
      "title": "前一半个体全部绕食物源跳",
      "detail": "那是一些程序的写法。正文的链只有第一只用 c1，其余只用相邻平均。两种写法的多样性不一样。"
    },
    {
      "title": "跟随者使用上一轮的前驱",
      "detail": "平均若仍用旧的 x_{i-1}，领导者本代的跳跃要再等一轮才传到链尾。示例按从前往后的顺序，用已经更新的前一只。"
    }
  ],
  "knobs": [
    {
      "name": "c1 的指数",
      "hint": "4t/T 是原文的系数。改小这个 4，领导者的大跳会持续更久。"
    },
    {
      "name": "链的长度",
      "hint": "个体越多尾巴越长，跟随者靠近食物源需要的迭代越多。示例用 20。"
    }
  ],
  "python": [
    {
      "filename": "salp_sphere.py",
      "caption": "二维球函数，20 只樽海鞘、60 次迭代。c1 按平方指数从 2 衰减，只有第一只围绕食物源跳动，其余与前一只平均。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(22)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 20, 60\nx = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(xi) for xi in x])\ngi = int(np.argmin(fit))\ngbest = x[gi].copy()\nbest = float(fit[gi])\nfor t in range(iters):\n    c1 = 2 * np.exp(-(4 * t / iters) ** 2)\n    for d in range(dim):\n        c2 = float(rng.random())\n        c3 = float(rng.random())\n        step = c1 * ((hi - lo) * c2 + lo)\n        if c3 < 0.5:\n            x[0, d] = gbest[d] + step\n        else:\n            x[0, d] = gbest[d] - step\n    x[0] = np.clip(x[0], lo, hi)\n    for i in range(1, n):\n        x[i] = np.clip((x[i] + x[i - 1]) / 2.0, lo, hi)\n    fit = np.array([f(xi) for xi in x])\n    gi = int(np.argmin(fit))\n    if fit[gi] < best:\n        best = float(fit[gi])\n        gbest = x[gi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "pso",
    "woa",
    "slime-mould"
  ],
  "sources": [
    "Mirjalili, S., Gandomi, A. H., Mirjalili, S. Z., Saremi, S., Faris, H., Mirjalili, S. M. Salp swarm algorithm: A bio-inspired optimizer for engineering design problems. Advances in Engineering Software, 114, 163–191, 2017."
  ]
},
{
  "id": "crow-search",
  "name": "乌鸦搜索算法",
  "nameEn": "Crow Search Algorithm",
  "summary": "每只乌鸦记住自己到过的最好位置。它多半朝另一只的记忆飞一段，小概率被察觉后改去一个随机位置。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "乌鸦搜索",
    "CSA",
    "Askarzadeh"
  ],
  "principle": [
    {
      "title": "位置和记忆分开更新",
      "paragraphs": [
        "记忆 m 初始化为各自的出发点。每一拍，乌鸦 i 随机选一只乌鸦 j 去跟随。若均匀随机数不小于察觉概率 AP，j 没有察觉，i 的新位置是 $x_i + r \\cdot fl \\cdot (m_j - x_i)$。r 是 [0,1] 的标量，fl 是飞行长度。示例取 AP=0.1、fl=2，因此 r·fl 最大为 2，乌鸦可以飞过 j 的记忆位置，落在它的另一侧。",
        "若随机数小于 AP，就认为 i 被察觉，这一拍不使用记忆，新位置在搜索盒里均匀重抽。两种情况都把坐标裁回搜索盒。位置无论变好变差都写成新位置；只有新位置的函数值小于该乌鸦自己的记忆时，才把记忆改成新位置。"
      ],
      "formula": {
        "tex": "x_i \\leftarrow x_i + r\\, fl\\, (m_j-x_i)",
        "caption": "仅当随机数 ≥ AP 时使用。否则 x 在搜索盒里重抽。fl=2，AP=0.1。"
      }
    },
    {
      "title": "被跟随的是记忆，不是当前位置",
      "paragraphs": [
        "j 当前站的地方可能是一次变差的移动，它的记忆仍是它到过的最好点。跟随记忆使乌鸦走向对方真正留下的好位置，而不是走向对方这一拍的偶然落点。一代之内，所有乌鸦都用本代开始时的记忆，飞完再统一决定谁可以写记忆，因此不会出现同一拍里记忆连锁更新。",
        "fl=2 意味着即使 r 只有 0.5，也会走完从 x 到 m_j 的全程。r 更大会过冲。球函数上过冲可能落到原点另一侧更近的地方，也可能更远；更远时位置仍然更新，但这只乌鸦的记忆保持不动，下一拍它还可以再朝别的记忆飞。AP=0.1 时大约一成的移动是全盒重抽，用来离开已经挤在一起的记忆。"
      ]
    },
    {
      "title": "示例记录的是记忆里的最小值",
      "paragraphs": [
        "20 只乌鸦、70 次迭代。打印的 best 是所有记忆中最小的函数值，不是当前 20 个位置的最小函数值。位置可以暂时变差，记忆不允许变差。",
        "和粒子群相比，这里没有惯性速度，跟随的对象是随机一只同伴的记忆，不是唯一的全局最优。同伴若还没找到好记忆，跟随它只是在搜索盒里换一个方向。察觉概率则是粒子群里没有的、强制重抽的那一支。"
      ]
    }
  ],
  "pros": [
    "记忆只在改进时改写，位置却允许变差，探索和保存最好点不冲突。",
    "跟随对象每拍随机更换，不把全部个体锁在同一个全局最优上。",
    "参数只有 AP 和 fl，两个都有直接的几何含义。"
  ],
  "cons": [
    "fl>1 时经常飞过目标，靠近之后仍会在记忆两侧跳跃。",
    "被跟随的记忆如果都很差，随机选择同伴不会自动改去跟最好的那一只。"
  ],
  "pitfalls": [
    {
      "title": "变差时连位置一起拒绝",
      "detail": "那就变成只接受改进的爬山，察觉和飞行长度都不再产生探索。位置必须更新，记忆才按是否改进决定。"
    },
    {
      "title": "跟随对方的当前位置",
      "detail": "当前位置可能是刚刚的随机重抽。原文跟随的是对方的记忆 m_j。"
    }
  ],
  "knobs": [
    {
      "name": "AP",
      "hint": "被察觉并整组重抽的概率，示例 0.1。接近 1 时几乎不做有方向的飞行。"
    },
    {
      "name": "fl",
      "hint": "飞行长度，示例 2。小于 1 时永远飞不到记忆点，大于 1 时会过冲。"
    }
  ],
  "python": [
    {
      "filename": "crow_search_sphere.py",
      "caption": "二维球函数，20 只乌鸦、70 次迭代。AP=0.1，fl=2。随机数不小于 AP 时飞向另一只的记忆，否则重抽；记忆只在变好时更新。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(23)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 20, 70\nAP, fl = 0.1, 2.0\nx = rng.uniform(lo, hi, size=(n, dim))\nmem = x.copy()\nmem_f = np.array([f(xi) for xi in x])\nbest = float(mem_f.min())\nfor _gen in range(iters):\n    new = np.empty_like(x)\n    for i in range(n):\n        j = int(rng.integers(0, n))\n        if float(rng.random()) >= AP:\n            new[i] = x[i] + float(rng.random()) * fl * (mem[j] - x[i])\n        else:\n            new[i] = rng.uniform(lo, hi, size=dim)\n        new[i] = np.clip(new[i], lo, hi)\n    fnew = np.array([f(xi) for xi in new])\n    improved = fnew < mem_f\n    mem[improved] = new[improved]\n    mem_f[improved] = fnew[improved]\n    x = new\n    best = min(best, float(mem_f.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "pso",
    "abc",
    "bees"
  ],
  "sources": [
    "Askarzadeh, A. A novel metaheuristic method for solving constrained engineering optimization problems: Crow search algorithm. Computers & Structures, 169, 1–12, 2016."
  ]
},
{
  "id": "bees",
  "name": "蜜蜂算法",
  "nameEn": "Bees Algorithm",
  "summary": "按适应度排出精英位点并招募更多蜜蜂，在失败就会缩小的邻域里取样，其余蜜蜂作为侦察蜂随机重抽。这是 Pham 的算法，不是人工蜂群。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "mealpy",
    "纯 NumPy"
  ],
  "aliases": [
    "蜜蜂算法",
    "Bees Algorithm",
    "Pham"
  ],
  "principle": [
    {
      "title": "位点按名次分配招募数",
      "paragraphs": [
        "每一轮先按函数值从好到差排序。前 e 个是精英位点，接下来直到第 m 个是入选位点，其余名额留给侦察蜂。精英位点派出 nep 只招募蜂，其他入选位点派出较少的 nsp 只。示例取种群 20、入选位点 m=6、其中精英 e=2、nep=8、nsp=3，于是侦察蜂是 14 只。",
        "招募蜂在位点当前中心的周围独立取样，每一维加上 [-ngh, ngh] 上的均匀数，再裁回搜索盒。取样过程中若出现更好的点，中心立刻移到那个点，后面的招募蜂围绕新中心继续抽。这一轮结束只保留该位点上最好的位置。侦察蜂不看邻域，直接在整个搜索盒里均匀抽取，并带回一个初始大小的邻域。"
      ],
      "formula": {
        "tex": "x \\leftarrow x_{\\mathrm{site}} + U(-\\mathrm{ngh},\\mathrm{ngh})",
        "caption": "精英位点重复 nep 次，其余入选位点重复 nsp 次。侦察蜂不使用这个邻域。"
      }
    },
    {
      "title": "邻域只在没有改进时缩小",
      "paragraphs": [
        "每个位点有自己的 ngh。初始值是 2，相对半宽为 5 的搜索盒，大约是盒宽的五分之一。若这一轮的招募蜂没有任何一只优于进入本轮时的中心，就把该位点的 ngh 乘上 0.9。有改进则半径保持不变，让下一轮仍能在新中心周围走同样远。",
        "缩小是按位点分别发生的，不是全局温度。一个已经贴近原点的精英位点会因为很难再改进而迅速缩小邻域，另一个还停在盒子边缘的位点若仍能找到更好的样本，就保持较大的半径继续挪。侦察蜂每次都把半径重置为 2，它们代表新发现的位点，不继承别人已经缩得很小的邻域。"
      ]
    },
    {
      "title": "不要把它写成人工蜂群",
      "paragraphs": [
        "人工蜂群用一维差分、适应度轮盘赌和 trial 上限。蜜蜂算法没有 trial，观察者也不是按概率抽一只蜜源，而是按名次分配固定数量的招募蜂。搜索尺度是显式的邻域半径 ngh，不是两只蜜源的坐标差。",
        "示例跑 60 轮。球函数上，精英位点的 8 次均匀采样很容易抽到更靠近原点的点，中心因此一截一截挪向原点；多次失败后半径乘 0.9，采样盒变小，函数值才能降到 0.5 以下。打印的是全程最小函数值。"
      ],
      "steps": [
        "按函数值排序，划出精英位点、其余入选位点和侦察蜂名额。",
        "精英位点用更多招募蜂在 ngh 邻域里取样，入选位点用较少的蜂。",
        "本轮没有改进就把该位点的 ngh 乘 0.9。",
        "侦察蜂在全盒重抽，补满种群。"
      ]
    }
  ],
  "pros": [
    "精英和普通位点的招募数不同，评价次数集中在当前最好的几个点上。",
    "邻域半径是显式参数，失败才缩小，比一条全局步长更好解释。",
    "侦察蜂每轮都补新点，入选名单不会只剩最初的那几个位点。"
  ],
  "cons": [
    "入选数、精英数、两种招募数和初始半径一共五个旋钮，比粒子群更多。",
    "邻域是轴对齐的均匀盒，变量尺度差很多时，同一 ngh 对每一维都不合适。"
  ],
  "pitfalls": [
    {
      "title": "用轮盘赌和 trial 实现它",
      "detail": "那是人工蜂群。蜜蜂算法按排序分配固定的招募人数，用邻域半径控制步长，没有失败次数上限。"
    },
    {
      "title": "每轮都缩小邻域",
      "detail": "还在快速下降的位点会被提前缩死。只在一整轮招募都没有改进时乘 0.9，有改进就保持半径。"
    }
  ],
  "knobs": [
    {
      "name": "e、m、nep、nsp",
      "hint": "精英数少于入选数，精英招募数多于普通位点。示例是 2、6、8、3，种群 20。"
    },
    {
      "name": "ngh 与缩小系数",
      "hint": "初始半径 2，失败时乘 0.9。初始半径应是搜索盒宽度的一个分数，而不是一个与盒子无关的常数。"
    }
  ],
  "python": [
    {
      "filename": "bees_sphere.py",
      "caption": "二维球函数，Pham 的蜜蜂算法。20 只蜜蜂、60 轮，2 个精英位点各 8 只招募蜂，另 4 个位点各 3 只，失败则邻域乘 0.9。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(24)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 20, 60\nm, e = 6, 2\nnep, nsp = 8, 3\nngh0 = 2.0\nshrink = 0.9\nx = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(xi) for xi in x])\nngh = np.full(n, ngh0)\nbest = float(fit.min())\nfor _gen in range(iters):\n    order = np.argsort(fit)\n    x = x[order]\n    fit = fit[order]\n    ngh = ngh[order]\n    new_x, new_f, new_ngh = [], [], []\n    for rank in range(m):\n        recruits = nep if rank < e else nsp\n        site = x[rank].copy()\n        site_f = float(fit[rank])\n        radius = float(ngh[rank])\n        improved = False\n        for _k in range(recruits):\n            cand = np.clip(site + rng.uniform(-radius, radius, size=dim), lo, hi)\n            fc = f(cand)\n            if fc < site_f:\n                site, site_f = cand, fc\n                improved = True\n        if not improved:\n            radius *= shrink\n        new_x.append(site)\n        new_f.append(site_f)\n        new_ngh.append(radius)\n    for _s in range(n - m):\n        cand = rng.uniform(lo, hi, size=dim)\n        new_x.append(cand)\n        new_f.append(f(cand))\n        new_ngh.append(ngh0)\n    x = np.array(new_x, dtype=float)\n    fit = np.array(new_f, dtype=float)\n    ngh = np.array(new_ngh, dtype=float)\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "abc",
    "pso",
    "firefly"
  ],
  "sources": [
    "Pham, D. T., Ghanbarzadeh, A., Koç, E., Otri, S., Rahim, S., Zaidi, M. The Bees Algorithm — A novel tool for complex optimisation problems. Intelligent Production Machines and Systems, 2006, pp. 454–459."
  ]
},
{
  "id": "afsa",
  "name": "人工鱼群算法",
  "nameEn": "Artificial Fish Swarm Algorithm",
  "summary": "每条鱼在视野内比较觅食、聚群和追尾三个候选步，只执行其中最优点，并用拥挤因子挡住过度拥挤的方向。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "人工鱼群",
    "AFSA",
    "鱼群算法"
  ],
  "principle": [
    {
      "title": "三个行为各算一个候选位置",
      "paragraphs": [
        "对第 $i$ 条鱼，先找出与它的欧氏距离小于视野 visual 的同伴。追尾：若同伴中的最优 $x_j$ 比自己好，并且同伴数占种群的比例小于拥挤因子 $\\delta$，就沿单位方向朝 $x_j$ 走一步，步长为 $\\mathrm{step}\\cdot\\mathrm{rand}$。聚群：把这些同伴的坐标取平均得到中心 $x_c$，中心更优且同样不拥挤时，朝 $x_c$ 走同样形式的一步。",
        "觅食不看同伴。在边长与 visual 相当的立方体里最多抽 try_number 个点，第一个比 $f(x_i)$ 小的点就成为前进目标；一个都没有，就在步长范围内各维均匀随机走一步。三个候选（加上这次随机步）都算出函数值后，只留下最小的那个，写回该鱼的位置。"
      ],
      "formula": {
        "tex": "x \\leftarrow x + \\mathrm{step}\\cdot\\mathrm{rand}\\cdot\\frac{y-x}{\\|y-x\\|}",
        "caption": "y 是追尾同伴、鱼群中心或觅食抽到的点。距离为零时不除，直接保持原地。"
      }
    },
    {
      "title": "拥挤因子决定追尾和聚群能不能用",
      "paragraphs": [
        "记视野内同伴数为 $n_f$，种群数为 $n$。追尾和聚群的前提都是 $n_f/n<\\delta$。$\\delta$ 小，鱼很容易觉得挤，两个社会行为几乎不触发，搜索退化成各鱼独立的随机试探。$\\delta$ 接近 1，鱼会挤进同一个已经发现的点，后面的迭代只在那个点附近踏步。",
        "球函数没有局部最优，挤在一起的代价主要是步长浪费。多峰函数上，$\\delta$ 太大会让整个鱼群钻进同一个盆地。视野则决定「同伴」这个词的含义：visual 大于搜索盒对角线时，每条鱼都看见全体，拥挤度几乎恒为 1。"
      ]
    },
    {
      "title": "示例里的尺度",
      "paragraphs": [
        "种群 20，视野 3.2，最大步长 1，拥挤因子 0.8，觅食最多试 4 次，共 40 轮。每条鱼的新位置都会剪回 $[-5,5]^2$。公告板只记录历史上最小的球函数值，不把最优点强制写回鱼群。",
        "步长用满 1 时，离原点还有数个单位的鱼一两步就跨进碗底；靠近原点以后，单步仍可能跨过 0。演示靠「只接受三个候选里最好的一个」把跨过头的那一步丢掉。"
      ],
      "steps": [
        "找视野内同伴，分别计算追尾和聚群的候选点。",
        "拥挤或没有更好的同伴时，这两个候选作废。",
        "觅食：在视野内试若干随机点，失败则随机迈步。",
        "在全部候选里取函数值最小的位置。"
      ]
    }
  ],
  "pros": [
    "追尾、聚群、觅食三个式子都只用当前坐标和函数值，没有速度记忆。",
    "拥挤因子是显式参数，鱼群会不会塌成一个点可以直接调。",
    "某次行为失败就退回觅食，不会因为没有同伴而停住。"
  ],
  "cons": [
    "视野和步长都是绝对长度，换一个搜索盒就要重设，不能照搬到不同尺度。",
    "每条鱼每轮要做多次试探评价，评价次数大约是种群乘以轮数再乘试探次数。"
  ],
  "pitfalls": [
    {
      "title": "视野盖住整个搜索盒",
      "detail": "每条鱼的同伴数都接近 n，只要 δ 不是接近 1，追尾和聚群会被拥挤条件整段关掉。"
    },
    {
      "title": "步长大于视野",
      "detail": "鱼按步长跳出自己刚看见的范围，下一代的同伴集合和这一步的判断对不上。"
    }
  ],
  "knobs": [
    {
      "name": "visual 与 step",
      "hint": "视野决定谁算邻居，步长决定这一步走多远。球函数上步长可取视野的三分之一左右。"
    },
    {
      "name": "δ 与 try_number",
      "hint": "δ 约 0.6 到 0.8。试探次数多，觅食更不容易落到随机步。"
    }
  ],
  "python": [
    {
      "filename": "afsa_sphere.py",
      "caption": "20 条鱼，视野 3.2、步长 1、拥挤因子 0.8。每轮在追尾、聚群和觅食里取函数值最小的一步。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(11)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn = 20\niters = 40\nvisual, step, delta, try_n = 3.2, 1.0, 0.8, 4\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\n\ndef move_toward(x, target):\n    diff = target - x\n    dist = np.linalg.norm(diff)\n    if dist < 1e-12:\n        return np.clip(x, lo, hi)\n    return np.clip(x + diff / dist * step * float(rng.random()), lo, hi)\n\nfor _ in range(iters):\n    nxt = X.copy()\n    for i in range(n):\n        dist = np.linalg.norm(X - X[i], axis=1)\n        neigh = np.where((dist > 0) & (dist < visual))[0]\n        cands = []\n        if len(neigh):\n            j = neigh[int(np.argmin(fit[neigh]))]\n            if fit[j] < fit[i] and len(neigh) / n < delta:\n                cands.append(move_toward(X[i], X[j]))\n            center = X[neigh].mean(axis=0)\n            if f(center) < fit[i] and len(neigh) / n < delta:\n                cands.append(move_toward(X[i], center))\n        moved = False\n        for _try in range(try_n):\n            trial = np.clip(X[i] + visual * rng.uniform(-1, 1, size=dim), lo, hi)\n            if f(trial) < fit[i]:\n                cands.append(move_toward(X[i], trial))\n                moved = True\n                break\n        if not moved:\n            cands.append(np.clip(X[i] + step * rng.uniform(-1, 1, size=dim), lo, hi))\n        vals = [f(c) for c in cands]\n        nxt[i] = cands[int(np.argmin(vals))]\n    X = nxt\n    fit = np.array([f(x) for x in X])\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "bfo",
    "sfla",
    "sparrow"
  ],
  "sources": [
    "李晓磊, 邵之江, 钱积新. 一种基于动物自治体的寻优模式：鱼群算法. 系统工程理论与实践, 2002."
  ]
},
{
  "id": "bfo",
  "name": "细菌觅食优化",
  "nameEn": "Bacterial Foraging Optimization",
  "summary": "细菌沿随机方向翻滚，适应度下降就沿同一方向继续游；一轮之后淘汰较差的一半并复制，再以小概率把个体随机迁走。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "细菌觅食",
    "BFO",
    "bacterial foraging"
  ],
  "principle": [
    {
      "title": "趋化：先翻滚，再沿同方向游",
      "paragraphs": [
        "每个细菌抽一个高斯向量并归一化成单位方向 $\\Delta$。候选点是 $x+C\\Delta$，剪到边界后若球函数值下降，就把这一步留下，并沿同一个 $\\Delta$ 继续走，最多一共 $N_s$ 步，一旦某一步不再下降就停。这就是翻滚加游动：方向只在翻滚时重抽，游动阶段不换向。",
        "Passino 的趋化步长 $C$ 是常数。常数步在碗底会来回跨过原点，所以这里在每一轮迁徙之后把 $C$ 乘 0.7，让后面的游动步变短。健康度不是终点的函数值，而是这一生所有趋化步上的函数值之和，和越小越健康。"
      ],
      "formula": {
        "tex": "x \\leftarrow x + C\\frac{\\Delta}{\\|\\Delta\\|}",
        "caption": "Δ 只在翻滚时重抽。游动沿用这一次的 Δ，最多 Ns 步，中间变差就停。"
      }
    },
    {
      "title": "繁殖只保留健康的一半",
      "paragraphs": [
        "一次繁殖周期含 $N_c$ 次趋化。周期结束时按健康度从小到大排序，丢掉后一半，前一半各复制一份，种群大小回到 $S$。复制体和母体坐标相同，相当于在已经找到的好区域加一倍采样，而不是往更远处探索。",
        "健康度用的是一路上的函数值之和，不是最后一步。一只细菌如果曾经路过原点附近、后来又游走了，它的健康度仍然好。排序因此偏向「这一生大多时候都在低处」的个体，而不只是终点碰巧好的个体。"
      ]
    },
    {
      "title": "迁徙以小概率把细菌扔掉",
      "paragraphs": [
        "繁殖做完若干次后进入消除与扩散：每个细菌以概率 $P_{ed}$ 被换成搜索盒里的均匀随机点，健康度从新位置重新积。概率小，大多数细菌留在复制出来的区域里；概率大，算法接近反复随机重启。",
        "演示取 $S=20$、$N_c=16$、$N_s=4$、繁殖 4 次、消除-扩散 2 轮、$P_{ed}=0.12$，初始步长 0.28。球函数值在每一次成功的游动之后立刻和历史最好比较。"
      ],
      "steps": [
        "抽单位方向，走一步；变好则沿该方向最多再游 Ns-1 步。",
        "把这一生各步的函数值加进健康度。",
        "按健康度保留前一半并复制。",
        "以 Ped 的概率把细菌重新均匀投放到搜索盒。"
      ]
    }
  ],
  "pros": [
    "游动把一次成功的方向连续用掉，单峰上比每步都重抽方向省评价。",
    "繁殖是直接复制，不需要交叉掩码或速度公式。",
    "消除-扩散的概率写在外面，探索强度和趋化步长互不绑死。"
  ],
  "cons": [
    "健康度是函数值之和，目标函数平移一个常数会改变排序，尽管最优点并没有动。",
    "固定步长过零点时会在原点两侧振荡，不额外缩短步长就停在步长量级的精度上。"
  ],
  "pitfalls": [
    {
      "title": "用终点适应度代替健康度之和",
      "detail": "短命的一次好运和在低谷里停留了很多步被当成一样。原文累加的是整段趋化生命。"
    },
    {
      "title": "消除概率设得接近 1",
      "detail": "复制出来的细菌大部分被随机点替换，繁殖等于没做。"
    }
  ],
  "knobs": [
    {
      "name": "C 与 Ns",
      "hint": "C 是翻滚和游动的步长，Ns 是同一方向最多走几步。碗底振荡时优先减小 C。"
    },
    {
      "name": "Ped",
      "hint": "消除-扩散概率。0.1 上下只是偶尔重置，再大就把种群打散。"
    }
  ],
  "python": [
    {
      "filename": "bfo_sphere.py",
      "caption": "20 只细菌。趋化步长从 0.28 起，每轮迁徙后乘 0.7；健康的一半分裂，并以 0.12 的概率随机迁徙。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(23)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nS, Nc, Ns, Nre, Ned = 20, 16, 4, 4, 2\nPed, chem_step = 0.12, 0.28\npop = rng.uniform(lo, hi, size=(S, dim))\nfit = np.array([f(x) for x in pop])\nbest = float(fit.min())\nfor _ell in range(Ned):\n    for _k in range(Nre):\n        health = np.zeros(S)\n        for _j in range(Nc):\n            for i in range(S):\n                direction = rng.normal(size=dim)\n                direction = direction / (np.linalg.norm(direction) + 1e-12)\n                cand = np.clip(pop[i] + chem_step * direction, lo, hi)\n                fc = f(cand)\n                if fc < fit[i]:\n                    pop[i], fit[i] = cand, fc\n                    for _swim in range(Ns - 1):\n                        cand = np.clip(pop[i] + chem_step * direction, lo, hi)\n                        fc = f(cand)\n                        if fc < fit[i]:\n                            pop[i], fit[i] = cand, fc\n                        else:\n                            break\n                health[i] += fit[i]\n                if fit[i] < best:\n                    best = float(fit[i])\n        order = np.argsort(health)\n        keep = order[: S // 2]\n        pop = np.vstack([pop[keep], pop[keep]])\n        fit = np.array([f(x) for x in pop])\n        best = min(best, float(fit.min()))\n    for i in range(S):\n        if rng.random() < Ped:\n            pop[i] = rng.uniform(lo, hi, size=dim)\n            fit[i] = f(pop[i])\n            if fit[i] < best:\n                best = float(fit[i])\n    chem_step *= 0.7\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "afsa",
    "krill",
    "marine-predators"
  ],
  "sources": [
    "Passino, K. M. Biomimicry of bacterial foraging for distributed optimization and control. IEEE Control Systems Magazine, 22(3):52-67, 2002."
  ]
},
{
  "id": "sfla",
  "name": "混合蛙跳算法",
  "nameEn": "Shuffled Frog Leaping Algorithm",
  "summary": "青蛙按适应度排序后轮流发进各模因组；组内用三角概率抽取子组，最差的一只先朝组内最好跳，不行再朝全局最好跳。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "混合蛙跳",
    "SFLA",
    "shuffled frog-leaping"
  ],
  "principle": [
    {
      "title": "排序之后轮流分牌",
      "paragraphs": [
        "每轮开始把全部青蛙按球函数值从小到大排好。第 1 只进模因组 1，第 2 只进模因组 2，直到第 $m$ 只进模因组 $m$，第 $m+1$ 只回到模因组 1。这样每个组里都有排名靠前的青蛙，也好坏相间，而不是把前几名全部塞进同一组。",
        "分组之后的更新只在组内进行，组与组之间这若干次跳跃互不看见。一组做完规定的局部迭代次数，才把所有青蛙放回一个池子重新排序、重新发牌。这就是 shuffle：模因组是临时的，不是固定物种。"
      ]
    },
    {
      "title": "子组用三角权重偏向好青蛙",
      "paragraphs": [
        "组内 $n$ 只青蛙已经按好坏排好时，第 $j$ 只被抽中的概率是 $2(n+1-j)/(n(n+1))$，$j$ 从 1 开始。最好的那只概率大约是最差那只的 $n$ 倍。从组里不放回地抽 $q$ 只组成子模因组，再在这 $q$ 只里找最好 $x_b$ 和最差 $x_w$。",
        "最差青蛙的跳跃是 $x_w+\\mathrm{rand}\\,(x_b-x_w)$，步长再截到 $D_{\\max}$。新位置更差，就改成朝当前全局最好 $x_g$ 做同样的一次跳跃。仍然更差，就用搜索盒里的均匀随机点替换 $x_w$。被替换的永远是子组里最差的那只。"
      ],
      "formula": {
        "tex": "x_w \\leftarrow x_w + \\mathrm{rand}\\,(x_b - x_w)",
        "caption": "rand 是一个标量。若这次没有改进，xb 换成全局最优再跳一次；再失败就随机重置。"
      }
    },
    {
      "title": "示例的分组",
      "paragraphs": [
        "24 只青蛙、4 个模因组，每组 6 只，子组 4 只，局部跳跃 8 次后才重新洗牌，一共洗 20 次。$D_{\\max}=2$，跳跃向量长于 2 就缩回长度 2，坐标再剪到 $[-5,5]$。",
        "三角权重在每次局部跳跃前按组内当前名次重算，所以刚跳完的那只青蛙，下一抽的概率会立刻变化。全局最好如果没有被选成子组最差，就不会被随机重置抹掉。"
      ],
      "steps": [
        "按适应度排序，轮流发进 m 个模因组。",
        "组内按三角概率不放回抽 q 只。",
        "最差者朝子组最好跳；失败则朝全局最好跳；再失败则随机重置。",
        "各组重复若干次后合并、重排、再发牌。"
      ]
    }
  ],
  "pros": [
    "洗牌保证好青蛙会进入每一个模因组，信息不用等扩散。",
    "每次只移动子组里最差的一只，最好的位置不会被一次失败的跳跃冲掉。",
    "跳跃公式只有一个均匀随机数，没有速度和社会学习系数。"
  ],
  "cons": [
    "模因组数、子组大小、局部迭代次数互相挤占同一份评价预算。",
    "两次跳跃都失败就完全随机重置，重置太频繁时好区域留不住。"
  ],
  "pitfalls": [
    {
      "title": "发牌时按组切块而不是轮流发",
      "detail": "排序后前 n 只进第一组、接下来 n 只进第二组，后面的组里没有好青蛙，局部跳跃没有方向。"
    },
    {
      "title": "Dmax 设成搜索盒宽度",
      "detail": "截断等于没截断，最差青蛙一次跳到对面边界，组内最好的信息只剩方向没有尺度。"
    }
  ],
  "knobs": [
    {
      "name": "模因组数 m 与子组 q",
      "hint": "m 把种群拆开，q 决定三角抽样的范围。q 接近组大小时，三角偏差变弱。"
    },
    {
      "name": "Dmax",
      "hint": "单次跳跃的最大长度。太小要很多局部迭代才跨得完一个组。"
    }
  ],
  "python": [
    {
      "filename": "sfla_sphere.py",
      "caption": "24 只青蛙分 4 组。子组按三角概率抽取，最差青蛙先跳向组内最好，不行再跳向全局最好。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(37)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nfrogs, memeplexes = 24, 4\nper = frogs // memeplexes\nsub_size, dmax = 4, 2.0\ngenerations, local_iters = 20, 8\nX = rng.uniform(lo, hi, size=(frogs, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\n\ndef leap(src, dst):\n    delta = float(rng.random()) * (dst - src)\n    length = np.linalg.norm(delta)\n    if length > dmax:\n        delta = delta / length * dmax\n    return np.clip(src + delta, lo, hi)\n\nfor _gen in range(generations):\n    order = np.argsort(fit)\n    X, fit = X[order].copy(), fit[order].copy()\n    for im in range(memeplexes):\n        idx = np.arange(im, frogs, memeplexes)\n        for _local in range(local_iters):\n            local = idx[np.argsort(fit[idx])]\n            weights = np.array([2.0 * (per + 1 - j) / (per * (per + 1)) for j in range(1, per + 1)])\n            weights = weights / weights.sum()\n            picked = rng.choice(per, size=sub_size, replace=False, p=weights)\n            sub = local[picked]\n            ib = sub[int(np.argmin(fit[sub]))]\n            iw = sub[int(np.argmax(fit[sub]))]\n            xg = X[int(np.argmin(fit))]\n            new = leap(X[iw], X[ib])\n            value = f(new)\n            if value >= fit[iw]:\n                new = leap(X[iw], xg)\n                value = f(new)\n            if value >= fit[iw]:\n                new = rng.uniform(lo, hi, size=dim)\n                value = f(new)\n            X[iw], fit[iw] = new, value\n            if value < best:\n                best = float(value)\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "afsa",
    "cat-swarm",
    "elephant"
  ],
  "sources": [
    "Eusuff, M. M., Lansey, K. E. Optimization of water distribution network design using the shuffled frog leaping algorithm. Journal of Water Resources Planning and Management, 129(3):210-225, 2003."
  ]
},
{
  "id": "cat-swarm",
  "name": "猫群优化",
  "nameEn": "Cat Swarm Optimization",
  "summary": "大多数猫做搜寻：复制若干份、改掉少数坐标再按适应度抽样；少数猫做追踪，用一次朝全局最优的速度更新。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "猫群",
    "CSO",
    "cat swarm"
  ],
  "principle": [
    {
      "title": "混合比把猫分成两种模式",
      "paragraphs": [
        "每一轮给每只猫抛一枚硬币，概率 MR 进入追踪模式，其余进入搜寻模式。MR 在原文里通常很小，大约百分之几到两成：大多数猫在原地附近产生候选，少数猫被全局最优拉动。MR 不是惯性权重，它只决定这一轮谁用哪一套更新。",
        "两种模式共用同一个全局最优，也就是当前种群里球函数值最小的位置。它在整轮猫都移动完之后才更新，因此同一轮里追踪模式看见的是上一轮的最优，而不是边走边变的那个。"
      ]
    },
    {
      "title": "搜寻：改少数维，再按差距抽样",
      "paragraphs": [
        "搜寻记忆池大小为 SMP。每份副本随机选 CDC 个坐标，选中的第 $d$ 维乘上 $1\\pm\\mathrm{SRD}$，再剪到边界。当前坐标本身也放进候选（SPC 为真），所以猫可以留在原地。",
        "最小化时，选中第 $k$ 个候选的未归一化权重是 $|F_k-F_{\\max}|/(F_{\\max}-F_{\\min})$，其中 $F_{\\max}$ 是候选里最差的函数值。越好的候选权重越大，最差的那个权重是 0。全体函数值相同就改成等概率。"
      ],
      "formula": {
        "tex": "x_{d} \\leftarrow x_{d}(1 \\pm \\mathrm{SRD})",
        "caption": "只改 CDC 个坐标。SRD 是相对当前坐标的比例，坐标接近 0 时这一步几乎不动。"
      }
    },
    {
      "title": "追踪是没有惯性项的一次速度更新",
      "paragraphs": [
        "追踪猫保存一个速度 $v$。更新是 $v\\leftarrow v+r_1 c_1(x_{\\mathrm{best}}-x)$，然后 $x\\leftarrow x+v$。这里没有单独的惯性系数，$c_1$ 常取 2。速度按坐标截到 $[-2,2]$，避免一项累加把猫直接打到边界上。",
        "搜寻用的乘法扰动在原点附近失效，因为 $0\\cdot(1\\pm\\mathrm{SRD})$ 还是 0。追踪模式不依赖这个乘法，它靠速度把猫拉向已经发现的最优点，球函数上主要靠这少数几只追踪猫把种群拖进碗底。"
      ],
      "steps": [
        "以概率 MR 指定本轮的追踪猫，其余为搜寻猫。",
        "搜寻猫产生 SMP 个副本，每个副本改 CDC 个坐标。",
        "按与最差候选的差距抽样一个副本。",
        "追踪猫用速度朝当前全局最优走一步，并截断速度。"
      ]
    }
  ],
  "pros": [
    "搜寻和追踪是两套完全不同的式子，混合比可以直接控制探索和拉动的比例。",
    "搜寻的抽样权重有闭式，不需要再设一个温度。",
    "追踪式和 PSO 的社会项相同，速度截断之后不会无界增长。"
  ],
  "cons": [
    "SRD 乘在当前坐标上，最优点如果在原点或任一坐标为 0，搜寻模式在该维没有步长。",
    "MR 很小时代价集中在搜寻的 SMP 次评价上，追踪猫太少就拉不动种群。"
  ],
  "pitfalls": [
    {
      "title": "把 SRD 理解成绝对步长",
      "detail": "式子是乘以 1±SRD。坐标绝对值很小的时候，绝对位移可以比搜索精度还小。"
    },
    {
      "title": "每一只猫都追踪",
      "detail": "MR=1 时搜寻消失，算法就是一条没有惯性权重、只有全局吸引的速度迭代。"
    }
  ],
  "knobs": [
    {
      "name": "MR",
      "hint": "追踪猫的比例。演示用 0.2。再小则几乎全是局部副本。"
    },
    {
      "name": "SMP、SRD、CDC",
      "hint": "副本数、相对扰动幅度、每次改几维。二维里 CDC 取 1 就是每次只改一个坐标。"
    }
  ],
  "python": [
    {
      "filename": "cat_swarm_sphere.py",
      "caption": "24 只猫，混合比 0.2。搜寻改一个坐标并按适应度抽样；追踪用截断后的速度走向全局最优。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(41)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 24, 50\nmixture, pool, srd, cdc, c1 = 0.2, 5, 0.2, 1, 2.0\nX = rng.uniform(lo, hi, size=(n, dim))\nV = rng.uniform(-0.5, 0.5, size=(n, dim))\nfit = np.array([f(x) for x in X])\ng = X[int(np.argmin(fit))].copy()\nbest = float(fit.min())\nfor _t in range(iters):\n    tracing = rng.random(n) < mixture\n    for i in range(n):\n        if not tracing[i]:\n            cands = []\n            for _s in range(pool):\n                y = X[i].copy()\n                for d in rng.choice(dim, size=min(cdc, dim), replace=False):\n                    y[d] = y[d] * (1.0 + srd * float(rng.choice([-1.0, 1.0])))\n                cands.append(np.clip(y, lo, hi))\n            cands.append(X[i].copy())\n            vals = np.array([f(y) for y in cands])\n            fmax, fmin = float(vals.max()), float(vals.min())\n            if fmax - fmin < 1e-12:\n                probs = np.ones(len(cands)) / len(cands)\n            else:\n                probs = np.abs(vals - fmax) / (fmax - fmin)\n                total = float(probs.sum())\n                probs = np.ones(len(cands)) / len(cands) if total < 1e-12 else probs / total\n            pick = int(rng.choice(len(cands), p=probs))\n            X[i] = cands[pick]\n            fit[i] = float(vals[pick])\n        else:\n            V[i] = np.clip(V[i] + rng.random(dim) * c1 * (g - X[i]), -2.0, 2.0)\n            X[i] = np.clip(X[i] + V[i], lo, hi)\n            fit[i] = f(X[i])\n    bi = int(np.argmin(fit))\n    if fit[bi] < best:\n        best = float(fit[bi])\n        g = X[bi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "sfla",
    "roach",
    "butterfly"
  ],
  "sources": [
    "Chu, S.-C., Tsai, P.-W., Pan, J.-S. Cat swarm optimization. PRICAI 2006, LNAI 4099, pp. 854-858."
  ]
},
{
  "id": "wolf-pack",
  "name": "狼群算法",
  "nameEn": "Wolf Pack Algorithm",
  "summary": "头狼是当前最优。其余狼先向若干随机方向探几步，再沿头狼方向奔袭固定步长，最后在头狼附近做一次小范围围捕。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "狼群",
    "WPA",
    "wolf pack"
  ],
  "principle": [
    {
      "title": "头狼不参加探查",
      "paragraphs": [
        "每一轮开始，函数值最小的那只狼是头狼，它这一轮保持不动。其余狼做探查：连续最多若干步，每一步在 $h$ 个随机单位方向上各走 $\\mathrm{step}_a$，谁更优就走到谁；若这一步 $h$ 个方向都没有改进，探查停止。探查是贪心的，狼不会主动走到更差的点。",
        "探查中如果某只狼的函数值小于头狼，它立刻成为新头狼，后面的奔袭以它为目标。三个步长都随迭代线性减小：$\\mathrm{step}_a$ 从 1.1 收到 0.05 附近，$\\mathrm{step}_b$ 从 1.4 缓降，$\\mathrm{step}_c$ 收到 0.02 附近，否则固定步长会在头狼两侧来回跳。"
      ]
    },
    {
      "title": "奔袭沿单位向量，距离为零就跳过",
      "paragraphs": [
        "非头狼的奔袭是 $x\\leftarrow x+\\mathrm{step}_b(g-x)/\\|g-x\\|$，其中 $g$ 是当前头狼。这是固定长度的一步，不是把差距乘一个随机系数，所以离头狼很远时也不会一步跨完整条对角线，离头狼很近时却会跨过去。",
        "$\\|g-x\\|$ 小于 $10^{-12}$ 时不再除，这只狼停在原地。奔袭不比较函数值，跨过头狼的狼可能变差；变好的那一只会在这一步之后接过头狼的位置，下一只狼奔袭的目标跟着换。"
      ],
      "formula": {
        "tex": "x \\leftarrow x + \\mathrm{step}_b\\frac{g-x}{\\|g-x\\|}",
        "caption": "g 是头狼。距离为零时不做这一步，避免除零。"
      }
    },
    {
      "title": "围捕用绝对差值而不是单位向量",
      "paragraphs": [
        "奔袭之后，非头狼再做一次围捕：$x\\leftarrow x+\\mathrm{step}_c\\cdot\\lambda\\odot|g-x|$，$\\lambda$ 的每个分量均匀取自 $[-1,1]$。离头狼越远，这一步的振幅越大；已经贴在头狼上时，绝对差值为 0，围捕不再移动。这一步只在函数值下降时保留。",
        "演示用 22 只狼、每轮最多探 3 步、每步 4 个方向，共 40 轮。头狼索引在探查和奔袭过程中会变，围捕开始前以当时的头狼为准，全部移动结束后再按函数值重新指定一次头狼。"
      ],
      "steps": [
        "除头狼外，向 h 个随机方向探路，变好才走。",
        "沿头狼的单位方向奔袭 step_b，距离为 0 则跳过。",
        "用 step_c 乘以与头狼各维绝对差做围捕，变差则撤回。",
        "用当前最小函数值重新指定头狼。"
      ]
    }
  ],
  "pros": [
    "奔袭步长固定，远离头狼时不会因为差值向量太长而一次飞出搜索盒。",
    "探查是多方向里取改进，头狼只有被真正更好的点替换。",
    "围捕的步长正比于与头狼的距离，贴住之后自然停住。"
  ],
  "cons": [
    "奔袭不看函数值，头狼附近的狼会被固定步长反复扔到对面。",
    "三个步长都是绝对长度，目标函数换尺度时要一起改。"
  ],
  "pitfalls": [
    {
      "title": "距离很小时仍做单位化",
      "detail": "头狼和某只狼重合时 g-x 是零向量，直接除会得到 NaN，后面整代坐标都坏掉。"
    },
    {
      "title": "围捕也强制接受",
      "detail": "围捕的随机符号有一半朝外。不比较函数值的话，刚奔袭到的好位置会被围捕步扔走。"
    }
  ],
  "knobs": [
    {
      "name": "step_a、step_b、step_c",
      "hint": "分别对应探查、奔袭、围捕。奔袭步长决定了头狼附近的来回振幅。"
    },
    {
      "name": "探查方向数 h",
      "hint": "每一步试几个随机方向。二维里 4 个方向通常够用。"
    }
  ],
  "python": [
    {
      "filename": "wolf_pack_sphere.py",
      "caption": "22 只狼。探查只接受改进，奔袭沿头狼单位方向走固定步长，围捕步长正比于与头狼的绝对差。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(53)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 22, 40\ndirections, scout_steps = 4, 3\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\nlead = int(np.argmin(fit))\nbest = float(fit[lead])\nfor t in range(iters):\n    progress = t / iters\n    step_a = 1.1 * (1 - progress) + 0.05\n    step_b = 1.4 * (1 - 0.65 * progress)\n    step_c = 0.45 * (1 - progress) + 0.02\n    for i in range(n):\n        if i == lead:\n            continue\n        pos, val = X[i].copy(), float(fit[i])\n        for _s in range(scout_steps):\n            improved = False\n            for _d in range(directions):\n                direction = rng.normal(size=dim)\n                direction = direction / (np.linalg.norm(direction) + 1e-12)\n                cand = np.clip(pos + step_a * direction, lo, hi)\n                fc = f(cand)\n                if fc < val:\n                    pos, val = cand, fc\n                    improved = True\n            if not improved:\n                break\n        X[i], fit[i] = pos, val\n        if val < fit[lead]:\n            lead = i\n            best = float(val)\n    for i in range(n):\n        if i == lead:\n            continue\n        diff = X[lead] - X[i]\n        dist = np.linalg.norm(diff)\n        if dist < 1e-12:\n            continue\n        X[i] = np.clip(X[i] + step_b * diff / dist, lo, hi)\n        fit[i] = f(X[i])\n        if fit[i] < fit[lead]:\n            lead = i\n            best = float(fit[i])\n    for i in range(n):\n        if i == lead:\n            continue\n        gap = np.abs(X[lead] - X[i])\n        cand = np.clip(X[i] + step_c * rng.uniform(-1, 1, size=dim) * gap, lo, hi)\n        fc = f(cand)\n        if fc < fit[i]:\n            X[i], fit[i] = cand, fc\n        if fit[i] < best:\n            lead = i\n            best = float(fit[i])\n    lead = int(np.argmin(fit))\n    best = float(fit[lead])\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "sparrow",
    "dragonfly",
    "eagle-strategy"
  ],
  "sources": [
    "吴虎胜, 张凤鸣, 吴庐山. 一种新的群体智能算法——狼群算法. 系统工程与电子技术, 2013."
  ]
},
{
  "id": "eagle-strategy",
  "name": "鹰策略",
  "nameEn": "Eagle Strategy",
  "summary": "以一定概率用 Lévy 飞行做全局位移，其余时间在当前最优点附近做逐步缩小的高斯采样。局部阶段用高斯游走代替原文的萤火虫。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "鹰策略",
    "eagle strategy",
    "Lévy 鹰策略"
  ],
  "principle": [
    {
      "title": "全局段是一次 Lévy 飞行",
      "paragraphs": [
        "每一只鹰以概率 0.3 走全局段。步长用 Mantegna 方法生成 $\\beta=1.5$ 的 Lévy 向量：先算 $\\sigma$，再取 $u/|v|^{1/\\beta}$。位移是 $0.15$ 倍的该向量乘上 $(x-x_{\\mathrm{best}})$，并先把 Lévy 分量截到 $[-8,8]$，避免重尾的一次抽样把坐标打成无穷。",
        "Lévy 的重尾让少数步子很长，多数步子很短。长步负责换一个盆地，短步和后面的局部段负责在盆地里走。全局段的中心仍是这只鹰自己的位置，不是直接把全体搬到当前最优。"
      ],
      "formula": {
        "tex": "x \\leftarrow x + 0.15\\,\\mathrm{Levy}_{1.5}\\odot(x-x_{\\mathrm{best}})",
        "caption": "Levy 用 Mantegna 抽样。局部段不用这个式子。"
      }
    },
    {
      "title": "局部段用收缩高斯代替萤火虫",
      "paragraphs": [
        "Yang 和 Deb 的原文把局部强化交给萤火虫算法，靠亮度把鹰拉向附近更亮的个体。这里换成一个更短的代替：以概率 0.7，直接在当前历史最优点周围抽 $x_{\\mathrm{best}}+\\sigma_t\\mathcal{N}(0,I)$。$\\sigma_t$ 从 2.2 线性收到 0.04。这不是萤火虫，没有个体之间的吸引核，只保留「全局 Lévy、局部加密」这两段分工。",
        "局部样本以历史最优为中心，而不是以每只鹰自己的位置为中心。球函数上，谁更靠近原点谁就成为新的中心，下一次高斯就围着它抽。$\\sigma_t$ 收得太快时，中心还在碗的半山腰，样本已经小到碰不到更低的点。"
      ]
    },
    {
      "title": "两段都只接受改进",
      "paragraphs": [
        "无论是 Lévy 步还是高斯样本，只有函数值小于这只鹰当前的值才写回它的位置；小于历史最好时，同时更新历史最好的坐标。萤火虫原式允许被亮度稍低的个体轻微拉动，这里的代替版本没有这个机制。",
        "演示用 20 只鹰、60 轮。搜索盒是 $[-5,5]^2$，高斯初值 2.2 足够从随机初始最优点覆盖到原点附近，之后 σ 缩小把采样收进碗底。"
      ],
      "steps": [
        "以 0.3 的概率做截断后的 Lévy 全局步。",
        "否则在历史最优周围按当前 σ 做高斯采样。",
        "只有函数值下降才接受。",
        "σ 随迭代从 2.2 线性降到 0.04。"
      ]
    }
  ],
  "pros": [
    "全局和局部是两段显式概率，而不是把两种步长加在同一个式子里。",
    "局部段只围着历史最优采样，单峰上不会被差的个体拖走。",
    "Lévy 用 Mantegna 一次抽样就能得到，不必自己拼稳定分布。"
  ],
  "cons": [
    "这里的局部段不是萤火虫，个体之间没有亮度吸引，不能复现原文局部段的聚类行为。",
    "σ 的下降表是事先定死的，和目标函数的局部曲率无关。"
  ],
  "pitfalls": [
    {
      "title": "Lévy 不截断",
      "detail": "β=1.5 的商分布有很大的尾部，一个分量到几十以后，乘上位置差会直接贴住搜索盒边界。"
    },
    {
      "title": "高斯中心用当前个体而不是历史最优",
      "detail": "那是围绕每个点的随机游走，不再是策略里的局部强化，差的鹰会在自己附近空转。"
    }
  ],
  "knobs": [
    {
      "name": "全局概率",
      "hint": "演示固定 0.3。再高则很少做局部加密，再低则 Lévy 几乎不出现。"
    },
    {
      "name": "σ 的起点和终点",
      "hint": "起点要盖住初始最优点到真最优的距离，终点决定最后能精细到什么程度。"
    }
  ],
  "python": [
    {
      "filename": "eagle_strategy_sphere.py",
      "caption": "20 只鹰。0.3 的概率做 Lévy 全局步，其余时间在历史最优附近做逐步缩小的高斯采样，以代替原文的萤火虫局部段。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(67)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nimport math\nn, iters = 20, 60\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\nbi = int(np.argmin(fit))\nbest = float(fit[bi])\ng = X[bi].copy()\n\ndef levy(beta=1.5):\n    num = math.gamma(1 + beta) * math.sin(math.pi * beta / 2)\n    den = math.gamma((1 + beta) / 2) * beta * 2 ** ((beta - 1) / 2)\n    sigma = (num / den) ** (1 / beta)\n    u = rng.normal(0, sigma, size=dim)\n    v = rng.normal(0, 1, size=dim)\n    return u / (np.abs(v) ** (1 / beta) + 1e-12)\n\nfor t in range(iters):\n    sigma = 2.2 * (1 - t / iters) + 0.04\n    for i in range(n):\n        if rng.random() < 0.3:\n            step = np.clip(levy(), -8, 8)\n            cand = np.clip(X[i] + 0.15 * step * (X[i] - g), lo, hi)\n        else:\n            cand = np.clip(g + rng.normal(0, sigma, size=dim), lo, hi)\n        fc = f(cand)\n        if fc < fit[i]:\n            X[i], fit[i] = cand, fc\n        if fc < best:\n            best = float(fc)\n            g = cand.copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "marine-predators",
    "butterfly",
    "krill"
  ],
  "sources": [
    "Yang, X.-S., Deb, S. Eagle strategy using Lévy walk and firefly algorithms for stochastic optimization. NICSO 2010."
  ]
},
{
  "id": "sparrow",
  "name": "麻雀搜索算法",
  "nameEn": "Sparrow Search Algorithm",
  "summary": "按适应度排序后，最好的一截生产者要么把坐标乘一个小于 1 的指数，要么加上正态噪声；其余麻雀按名次用两段跟随式，另有几只按是否处于最优做警戒移动。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "麻雀搜索",
    "SSA",
    "sparrow search"
  ],
  "principle": [
    {
      "title": "生产者看这一轮的警戒随机数",
      "paragraphs": [
        "先按球函数值从小到大排序。前 $PD\\cdot n$ 只是生产者，演示里 PD 取 0.2。整轮共用一个 $R_2\\sim U(0,1)$，警戒阈值 ST 固定为 0.8。$R_2<\\mathrm{ST}$ 时，第 $i$ 只（从 1 数起）的更新是 $x\\leftarrow x\\exp(-i/(\\alpha T))$，$\\alpha$ 是 $(0,1]$ 里的均匀数，$T$ 是总迭代次数。指数项小于 1，所以这一步是把每个坐标朝 0 收缩，而不是朝当前最优收缩。",
        "$R_2\\ge\\mathrm{ST}$ 时生产者改为 $x\\leftarrow x+Q$，$Q$ 是标准正态向量。安全模式下的乘法只在最优点位于坐标原点时碰巧正确；碗如果平移离开原点，同一式子会把生产者拉向 0 而不是拉向碗底。这是式子本身的坐标偏好，不是参数没调好。"
      ],
      "formula": {
        "tex": "x \\leftarrow \\begin{cases} x\\exp(-i/(\\alpha T)) & R_2<ST \\\\ x+Q & R_2\\ge ST \\end{cases}",
        "caption": "i 是排序后的名次，从 1 开始。ST=0.8。Q 为标准正态。"
      }
    },
    {
      "title": "跟随者按名次分成两段",
      "paragraphs": [
        "名次 $i>n/2$ 的跟随者用 $x\\leftarrow Q\\exp((x_{\\mathrm{worst}}-x)/i^2)$，$Q$ 此时是一个正态标量，指数按坐标相除。这段会把较差的一半重新撒到一个由最差个体决定的位置附近。",
        "名次不超过 $n/2$ 的跟随者用 $x\\leftarrow x_{\\mathrm{best}}+|x-x_{\\mathrm{best}}|\\odot A$，$A$ 的每个分量独立取 $\\pm 1$。这是相对当前最优的反射：某一维的绝对偏差保持不变，只随机翻转符号。它不缩小距离，只是把麻雀镜像到最优点的另一侧。"
      ]
    },
    {
      "title": "警戒者只改少数几只",
      "paragraphs": [
        "另抽 $SD\\cdot n$ 只做警戒，SD 取 0.2。若这只麻雀就是当前最优，给它加一个标准差 0.15 的正态步，让它离开原地；否则 $x\\leftarrow x_{\\mathrm{best}}+|x-x_{\\mathrm{best}}|\\cdot\\beta$，$\\beta$ 是一个正态标量。原文用最差个体和适应度差做分母，这里警戒段按「在最优就走开，否则靠近」写成上面的两支，避免适应度打平时除零。",
        "全部位置更新完之后如果这一代的最小值比历史最差还差，就把历史最优点写回本代最差的那只。60 轮、种群 24，坐标每次都剪回 $[-5,5]^2$。"
      ],
      "steps": [
        "按函数值排序，前 20% 为生产者。",
        "R2<0.8 时生产者做指数收缩，否则加正态噪声。",
        "后一半跟随者用最差个体的指数式，前一半相对最优做 ±1 反射。",
        "抽 20% 做警戒：最优个体走开，其余靠近最优。"
      ]
    }
  ],
  "pros": [
    "生产者、跟随者、警戒者三套式子按名次和角色分开，每一只麻雀只用其中一套。",
    "ST 是固定阈值 0.8，不需要随迭代另做一张表。",
    "反射步能把麻雀放到最优点的对侧，单峰上对侧往往更靠近原点。"
  ],
  "cons": [
    "安全模式下的指数收缩指向坐标原点，最优点不在原点时这是系统偏差。",
    "跟随者后半段的指数可能很大，不剪裁边界时坐标会溢出。"
  ],
  "pitfalls": [
    {
      "title": "名次 i 从 0 开始",
      "detail": "指数里出现除以 0，或第 1 只生产者完全不收缩。名次要从 1 数。"
    },
    {
      "title": "警戒段用 fi-fworst 做分母且不加小量",
      "detail": "最优和最差一旦相同，整段更新变成 NaN。"
    }
  ],
  "knobs": [
    {
      "name": "PD 与 SD",
      "hint": "生产者比例和警戒者比例。演示都是 0.2。生产者太多时指数收缩会主导整个种群。"
    },
    {
      "name": "ST",
      "hint": "原文取 0.8。再低则生产者更多轮次只加噪声，不做收缩。"
    }
  ],
  "python": [
    {
      "filename": "sparrow_sphere.py",
      "caption": "24 只麻雀，生产者比例 0.2，ST=0.8。安全时坐标乘指数收缩，危险时加正态噪声，并保留历史最优。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(71)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 24, 60\npd, sd, st = 0.2, 0.2, 0.8\nn_prod = max(1, int(n * pd))\nn_danger = max(1, int(n * sd))\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\ng = X[int(np.argmin(fit))].copy()\nfor _t in range(1, iters + 1):\n    order = np.argsort(fit)\n    X, fit = X[order], fit[order]\n    x_best, x_worst = X[0].copy(), X[-1].copy()\n    alarm = float(rng.random())\n    nxt = X.copy()\n    for i in range(n):\n        rank = i + 1\n        if i < n_prod:\n            if alarm < st:\n                alpha = float(rng.random()) + 1e-12\n                nxt[i] = X[i] * np.exp(-rank / (alpha * iters))\n            else:\n                nxt[i] = X[i] + rng.normal(size=dim)\n        elif rank > n / 2:\n            nxt[i] = float(rng.normal()) * np.exp((x_worst - X[i]) / (rank ** 2))\n        else:\n            signs = rng.choice(np.array([-1.0, 1.0]), size=dim)\n            nxt[i] = x_best + np.abs(X[i] - x_best) * signs\n        nxt[i] = np.clip(nxt[i], lo, hi)\n    for i in rng.choice(n, size=n_danger, replace=False):\n        if fit[i] <= fit[0] + 1e-15:\n            nxt[i] = np.clip(X[i] + rng.normal(0.0, 0.15, size=dim), lo, hi)\n        else:\n            nxt[i] = np.clip(x_best + np.abs(X[i] - x_best) * float(rng.normal()), lo, hi)\n    fit_new = np.array([f(x) for x in nxt])\n    if float(fit_new.min()) > best:\n        worst = int(np.argmax(fit_new))\n        nxt[worst] = g\n        fit_new[worst] = best\n    X, fit = nxt, fit_new\n    bi = int(np.argmin(fit))\n    if fit[bi] < best:\n        best = float(fit[bi])\n        g = X[bi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "afsa",
    "seagull",
    "wolf-pack"
  ],
  "sources": [
    "Xue, J., Shen, B. A novel swarm intelligence optimization approach: sparrow search algorithm. Systems Science & Control Engineering, 8(1):22-34, 2020."
  ]
},
{
  "id": "roach",
  "name": "蟑螂侵扰优化",
  "nameEn": "Roach Infestation Optimization",
  "summary": "速度同时朝自己的历史最好和一只近邻的历史最好拉，近邻要落在中位距离之内，使用邻居项的概率随邻居数增加；饥饿步数到达上限就随机迁走。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "蟑螂侵扰",
    "RIO",
    "roach infestation"
  ],
  "principle": [
    {
      "title": "社会项来自中位距离内的一只邻居",
      "paragraphs": [
        "先算全体两两欧氏距离，取上三角的中位数作为本轮的邻居阈值。第 $i$ 只蟑螂的邻居是距离大于 0 且不超过这个中位数的其他个体。邻居数记为 $n_i$，则以概率 $n_i/(n-1)$ 启用社会项：在这些邻居里均匀抽一只 $j$，用它的历史最好 $p_j$。概率不触发，或根本没有邻居时，社会项就用自己的 $p_i$，这一项自动消失。",
        "速度是 $\\omega v + c r_1(p_i-x)+c r_2(p_j-x)$，再按分量截到 $[-1.5,1.5]$。$\\omega$ 从 0.85 线性降到 0.35，$c=1.6$。这和标准 PSO 的差别只在第二吸引子：它是随机近邻的历史最好，不是种群唯一的全局最好，而且要先过中位距离和概率两道门。"
      ],
      "formula": {
        "tex": "v \\leftarrow \\omega v + c r_1 (p_i-x) + c r_2 (p_j-x)",
        "caption": "pj 只在邻居落在中位距离内、并且一次均匀随机数小于 ni/(n-1) 时才换成邻居的历史最好。"
      }
    },
    {
      "title": "饥饿计数触发迁走",
      "paragraphs": [
        "每只蟑螂有一个饥饿计数。这一步的新位置如果刷新了它自己的历史最好，计数归零；否则加 1。计数达到 8，就把当前位置换成搜索盒里的均匀随机点，速度重抽成小的正态向量，计数归零。历史最好 $p_i$ 保留，不跟着被随机点覆盖。",
        "迁走只改变现在站的位置。下一步的速度里仍有 $p_i-x$，蟑螂会被拉回它记得的食物，而不是把已经找到的点忘掉。计数阈值太小，蟑螂还没走到 $p_i$ 附近就被再次扔走。"
      ]
    },
    {
      "title": "历史最好和全局记录分开",
      "paragraphs": [
        "比较时同时看新位置的函数值和 $p_i$ 上的函数值，历史最好那一个数单独保存。种群被饥饿迁走打散时，这个数不会回退。演示用 24 只蟑螂、70 轮。",
        "中位距离每轮重算。种群收拢以后阈值变小，能称为邻居的个体变少，社会项更难打开，蟑螂更多只靠自己的 $p_i$ 移动。这是阈值取得中位数的直接结果，不是额外的退火。"
      ],
      "steps": [
        "用两两距离的中位数划定邻居。",
        "以 ni/(n-1) 的概率把社会项换成随机邻居的历史最好。",
        "截断速度后更新位置，刷新个人最好则清空饥饿计数。",
        "计数达到 8 就随机迁走当前位置，但保留个人最好。"
      ]
    }
  ],
  "pros": [
    "吸引子是近邻而不是唯一全局最优，信息只在中位距离内传递。",
    "启用社会项的概率随邻居数增加，孤零零的蟑螂不会硬去追一个很远的同伴。",
    "饥饿迁走不抹掉个人最好，随机重置不会把已有成绩清零。"
  ],
  "cons": [
    "每轮要算完整的距离矩阵，种群一大这一步比速度更新本身贵。",
    "饥饿阈值和惯性一起决定还会不会在碗底停留，两个都小就会不停地被扔出碗底。"
  ],
  "pitfalls": [
    {
      "title": "迁走时把个人最好也重置",
      "detail": "饥饿只该换当前位置。连 p_i 一起换，等于把这只蟑螂之前的评价全部作废。"
    },
    {
      "title": "用平均距离代替中位数",
      "detail": "少数离群点会把阈值拉得很大，所有个体都变成邻居，近邻这个限制名存实亡。"
    }
  ],
  "knobs": [
    {
      "name": "饥饿上限",
      "hint": "演示为 8 步不改进就迁走。太大则和普通速度迭代没有区别。"
    },
    {
      "name": "惯性 ω",
      "hint": "从 0.85 降到 0.35。降得慢，速度更不容易停在个人最好上。"
    }
  ],
  "python": [
    {
      "filename": "roach_sphere.py",
      "caption": "24 只蟑螂。速度朝个人最好和中位距离内的随机邻居拉动，连续 8 步没有改进就随机迁走当前位置。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(83)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, iters = 24, 70\nhunger_limit = 8\nX = rng.uniform(lo, hi, size=(n, dim))\nV = rng.normal(0.0, 0.3, size=(n, dim))\nfit = np.array([f(x) for x in X])\npersonal = X.copy()\npersonal_fit = fit.copy()\nhunger = np.zeros(n)\nbest = float(fit.min())\nfor t in range(iters):\n    inertia = 0.85 - 0.5 * t / iters\n    accel = 1.6\n    dist = np.linalg.norm(X[:, None, :] - X[None, :, :], axis=2)\n    median = float(np.median(dist[np.triu_indices(n, k=1)]))\n    for i in range(n):\n        neigh = np.where((dist[i] > 0) & (dist[i] <= median))[0]\n        social = personal[i]\n        if len(neigh):\n            if rng.random() < len(neigh) / (n - 1):\n                j = int(rng.choice(neigh))\n                social = personal[j]\n        V[i] = inertia * V[i]\n        V[i] = V[i] + accel * rng.random(dim) * (personal[i] - X[i])\n        V[i] = V[i] + accel * rng.random(dim) * (social - X[i])\n        V[i] = np.clip(V[i], -1.5, 1.5)\n        X[i] = np.clip(X[i] + V[i], lo, hi)\n        fi = f(X[i])\n        if fi < personal_fit[i]:\n            personal[i] = X[i].copy()\n            personal_fit[i] = fi\n            hunger[i] = 0\n        else:\n            hunger[i] += 1\n        if hunger[i] >= hunger_limit:\n            X[i] = rng.uniform(lo, hi, size=dim)\n            V[i] = rng.normal(0.0, 0.3, size=dim)\n            fi = f(X[i])\n            hunger[i] = 0\n        fit[i] = fi\n        if personal_fit[i] < best:\n            best = float(personal_fit[i])\n        if fi < best:\n            best = float(fi)\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "cat-swarm",
    "grasshopper",
    "dragonfly"
  ],
  "sources": [
    "Havens, T. C., Spain, C. J., Salmon, N. G., Keller, J. M. Roach infestation optimization. IEEE Swarm Intelligence Symposium, 2008."
  ]
},
{
  "id": "snake",
  "name": "蛇优化算法",
  "nameEn": "Snake Optimizer",
  "summary": "种群对半分成雄性和雌性。食物量 Q 和温度决定探索、绕食物移动，或是打架与交配；交配后偶尔替换最差的一雄一雌。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "蛇优化",
    "SO",
    "snake optimizer"
  ],
  "principle": [
    {
      "title": "Q 和温度是两道开关",
      "paragraphs": [
        "第 $t$ 代（从 1 计到 $T$）的温度是 $\\exp(-t/T)$，食物量是 $Q=0.5\\exp((t-T)/T)$。$Q$ 从大约 0.18 升到 0.5，温度从接近 $e^{-1/T}$ 降到 $e^{-1}$。$Q<0.25$ 走探索；$Q\\ge 0.25$ 且温度大于 0.6 走绕食物的开采；温度再低就进入打架或交配。三支是互斥的，同一代不会混用。",
        "种群下标 0 到 $n/2-1$ 是雄性，其余是雌性，两侧数量相同。食物位置是当前全体里函数值最小的坐标，每一代开始时取一次。下面所有除法的分母都加上 $10^{-12}$，因为球函数可以取到 0，原文里 $\\exp(-f_{\\mathrm{rand}}/f_i)$ 的分母不能是 0。"
      ],
      "formula": {
        "tex": "Q=0.5\\exp((t-T)/T),\\quad \\mathrm{Temp}=\\exp(-t/T)",
        "caption": "Q<0.25 探索；Q 足够且 Temp>0.6 绕食物；否则打架或交配。"
      }
    },
    {
      "title": "探索和热开采的位移",
      "paragraphs": [
        "探索时，雄性 $i$ 随机挑另一只雄性 $r$，令 $A=\\exp(-f_r/(f_i+\\varepsilon))$，然后 $x_i\\leftarrow x_r \\pm 0.05 A \\odot ((h-l)\\mathrm{rand}+l)$。$0.05$ 是原文的 $c_2$，后面的向量均匀落在 $[l,h]^d$。雌性用雌性内部的随机个体做同样的式子。正负号各以一半概率选取。",
        "温度仍高于 0.6 时，每一只蛇（不分性别）做 $x\\leftarrow x_{\\mathrm{food}}\\pm 2\\,\\mathrm{Temp}\\,\\mathrm{rand}\\odot(x_{\\mathrm{food}}-x)$。系数 2 是原文的 $c_3$。Temp 接近 0.6 时，这一步的长度可以超过与食物的距离，会跨到食物的另一侧。"
      ]
    },
    {
      "title": "冷下来之后打架或交配",
      "paragraphs": [
        "对每一对同下标的雄性和雌性，以概率 0.6 打架，否则交配。打架时雄性朝雌性最优个体 $x_{f}^{\\star}$ 移动：$x\\leftarrow x \\pm c_3 \\exp(-f(x_f^{\\star})/(f_i+\\varepsilon))\\,\\mathrm{rand}\\odot(Q x_f^{\\star}-x)$。雌性对称地使用雄性最优。交配则把对方从「该性别的最优」换成同下标的那一只异性，指数里的分子改成对方的函数值。",
        "这一代只要发生过交配，就以 0.5 的概率把当前最差雄性和最差雌性换成搜索盒中的随机点，对应原文在产卵后替换最差个体。全部新坐标剪回边界后再统一评价。演示取 24 条蛇、80 代。"
      ],
      "steps": [
        "计算 Q 和 Temp，并记下全体最优和两个性别的最优。",
        "Q<0.25：相对随机同性个体做 ±0.05 的探索步。",
        "温度高于 0.6：绕食物做 ±2 Temp 倍的步。",
        "否则打架或交配；交配后以一半概率替换最差的一雄一雌。"
      ]
    }
  ],
  "pros": [
    "三个阶段由 Q 和温度的闭式决定，不另设一张概率表。",
    "雄性和雌性的最优分开使用，冷阶段的方向来自异性而不是全体最优。",
    "分母加小量之后，某一次函数值为 0 不会让指数变成 NaN。"
  ],
  "cons": [
    "Q 的上升和温度的下降绑在同一代计数上，不能单独延长探索。",
    "热开采的系数是 2 倍温度，温度还没降下来时容易跨过食物位置。"
  ],
  "pitfalls": [
    {
      "title": "雌雄数量不相等还按同一下标配对",
      "detail": "交配式要把第 i 只雄性和第 i 只雌性配成一对。种群必须是偶数，并且两半对齐。"
    },
    {
      "title": "函数值为 0 时仍用 fi 做除数",
      "detail": "球函数的最优是 0。一旦某只蛇到达原点，下一代的指数项会除零。"
    }
  ],
  "knobs": [
    {
      "name": "阶段阈值 0.25 和 0.6",
      "hint": "前者比较的是 Q，后者比较的是温度。改阈值会提前或推迟进入交配。"
    },
    {
      "name": "c2 与 c3",
      "hint": "探索系数 0.05，打架、交配和热开采系数 2。c2 再大，探索就不再是当前位置附近的小扰动。"
    }
  ],
  "python": [
    {
      "filename": "snake_sphere.py",
      "caption": "24 条蛇对半分成雌雄。Q<0.25 时探索，温度高时绕食物移动，冷下来则打架或交配，并偶尔替换最差个体。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(97)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nimport math\nn, total = 24, 80\nhalf = n // 2\nc2, c3 = 0.05, 2.0\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nfor t in range(1, total + 1):\n    temp = math.exp(-t / total)\n    quantity = 0.5 * math.exp((t - total) / total)\n    food = X[int(np.argmin(fit))].copy()\n    best_m = int(np.argmin(fit[:half]))\n    best_f = int(np.argmin(fit[half:]))\n    nxt = X.copy()\n    mated = False\n    if quantity < 0.25:\n        for i in range(half):\n            jr = int(rng.integers(0, half))\n            am = math.exp(-fit[jr] / (fit[i] + 1e-12))\n            sign = float(rng.choice([-1.0, 1.0]))\n            nxt[i] = X[jr] + sign * c2 * am * (rng.random(dim) * (hi - lo) + lo)\n            kr = int(rng.integers(0, half))\n            af = math.exp(-fit[half + kr] / (fit[half + i] + 1e-12))\n            sign = float(rng.choice([-1.0, 1.0]))\n            nxt[half + i] = X[half + kr] + sign * c2 * af * (rng.random(dim) * (hi - lo) + lo)\n    elif temp > 0.6:\n        for i in range(n):\n            sign = float(rng.choice([-1.0, 1.0]))\n            nxt[i] = food + sign * c3 * temp * rng.random(dim) * (food - X[i])\n    else:\n        for i in range(half):\n            if rng.random() < 0.6:\n                fm = math.exp(-fit[half + best_f] / (fit[i] + 1e-12))\n                sign = float(rng.choice([-1.0, 1.0]))\n                nxt[i] = X[i] + sign * c3 * fm * rng.random(dim) * (quantity * X[half + best_f] - X[i])\n                ff = math.exp(-fit[best_m] / (fit[half + i] + 1e-12))\n                sign = float(rng.choice([-1.0, 1.0]))\n                nxt[half + i] = X[half + i] + sign * c3 * ff * rng.random(dim) * (quantity * X[best_m] - X[half + i])\n            else:\n                mated = True\n                mm = math.exp(-fit[half + i] / (fit[i] + 1e-12))\n                sign = float(rng.choice([-1.0, 1.0]))\n                nxt[i] = X[i] + sign * c3 * mm * rng.random(dim) * (quantity * X[half + i] - X[i])\n                mf = math.exp(-fit[i] / (fit[half + i] + 1e-12))\n                sign = float(rng.choice([-1.0, 1.0]))\n                nxt[half + i] = X[half + i] + sign * c3 * mf * rng.random(dim) * (quantity * X[i] - X[half + i])\n        if mated and rng.random() < 0.5:\n            worst_m = int(np.argmax(fit[:half]))\n            worst_f = half + int(np.argmax(fit[half:]))\n            nxt[worst_m] = rng.uniform(lo, hi, size=dim)\n            nxt[worst_f] = rng.uniform(lo, hi, size=dim)\n    X = np.clip(nxt, lo, hi)\n    fit = np.array([f(x) for x in X])\n    if float(fit.min()) < best:\n        best = float(fit.min())\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "crayfish",
    "seagull",
    "butterfly"
  ],
  "sources": [
    "Hashim, F. A., Hussien, A. G. Snake Optimizer: A novel meta-heuristic optimization algorithm. Knowledge-Based Systems, 242:108320, 2022."
  ]
},
{
  "id": "seagull",
  "name": "海鸥优化算法",
  "nameEn": "Seagull Optimization Algorithm",
  "summary": "迁移系数 A 从 2 降到 0，先得到 Cs=A x；攻击段用指数螺旋的三个坐标相乘，再把这个容易溢出的位移截到随迭代缩小的半径内。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "海鸥优化",
    "SOA",
    "seagull"
  ],
  "principle": [
    {
      "title": "迁移只用一个线性下降的系数",
      "paragraphs": [
        "控制参数 $f_c=2$，第 $t$ 代（从 0 计）的迁移系数是 $A=2-2t/T$。它从 2 降到接近 0。第 $i$ 只海鸥的迁移位置是向量 $C_s=A x_i$，也就是把当前坐标按同一个标量缩小或放大，没有单独的随机方向。",
        "A 大于 1 时 $C_s$ 落在比当前位置更远离原点的地方，A 小于 1 时 $C_s$ 比当前位置更靠近原点。这个系数不看函数值，所以迁移本身不是下降步，它只给后面的攻击段一个参考点。"
      ],
      "formula": {
        "tex": "A=2-2t/T,\\quad C_s=A x",
        "caption": "fc=2。A 只随迭代变化，所有海鸥共用同一个 A。"
      }
    },
    {
      "title": "螺旋攻击的乘积会溢出",
      "paragraphs": [
        "攻击段先抽 $\\theta\\in(0,2\\pi]$，螺旋半径 $r=u e^{\\theta v}$。原文常用 $u=v=1$，于是 $r=e^{\\theta}$，最大约 $e^{2\\pi}\\approx535$。三个螺旋坐标是 $x_s=r\\cos\\theta$、$y_s=r\\sin\\theta$、$z_s=r\\theta$，攻击用的标量是三者相乘，量级是 $r^3\\cos\\theta\\sin\\theta\\cdot\\theta$，可以到 $10^8$ 以上。",
        "位置式写成 $x_{\\mathrm{best}}+D_s\\cdot x_s y_s z_s$，其中 $D_s=|x_{\\mathrm{best}}-C_s|$ 按坐标取绝对值。这个乘积就是发散的原因：方向只由 $D_s$ 的正分量和乘积的符号决定，长度却没有上界。演示保留这个方向，把位移向量的长度截到半径 $\\rho=(h-l)(0.35(1-t/T)+0.02)$ 以内，再剪回 $[-5,5]^2$。"
      ],
      "formula": {
        "tex": "r=u e^{\\theta v},\\quad x \\leftarrow x_{\\mathrm{best}}+D_s\\, x_s y_s z_s",
        "caption": "Ds=|xbest-Cs|。实现里把 Ds·xs·ys·zs 的长度截到随时间缩小的半径，否则坐标会贴在边界上。"
      }
    },
    {
      "title": "截断之后仍然沿原方向",
      "paragraphs": [
        "记未截断的位移为 $raw=D_s\\cdot x_s y_s z_s$。若它的长度 $L$ 大于当前半径，就改用 $raw/L\\cdot\\rho$；否则保持原长度。符号、以及 $D_s$ 各分量的比例都不变，变的只是允许走多远。半径从大约 3.7 收到 0.2，前期能离开当前最优点，后期只在它附近取样。",
        "每一只海鸥的新位置直接替换旧位置，若函数值更小则更新历史最优。种群 24、迭代 80。不截断时，同样的螺旋在第一代就会把所有海鸥打到边界，后面的 A 下降也拉不回来。"
      ],
      "steps": [
        "计算 A=2-2t/T 和 Cs=A x。",
        "抽 θ，用 u=v=1 得到 r、xs、ys、zs。",
        "形成 Ds·xs·ys·zs，长度超过当前半径就缩回。",
        "新位置为历史最优加这个位移，并剪到边界。"
      ]
    }
  ],
  "pros": [
    "迁移系数的定义只有 fc 和迭代比，没有额外随机项。",
    "螺旋的 u、v、θ 与原文一致，截断只限制长度，不改方向。",
    "半径随迭代下降，攻击从大步收到最优点附近的小步。"
  ],
  "cons": [
    "三个螺旋坐标相乘在 θ 接近 2π 时必然溢出，不截断就无法在有界盒子里使用原文位置式。",
    "位移方向来自绝对值向量 Ds，只能沿第一象限或其反方向，不是平面上的自由螺旋。"
  ],
  "pitfalls": [
    {
      "title": "把 xs、ys、zs 直接相乘后不加截断",
      "detail": "r^3 量级的标量乘上 Ds 后，坐标会变成 10 的高次，剪裁后全部贴在 ±5 上，最优不再更新。"
    },
    {
      "title": "u、v 随意改小却仍称未改螺旋",
      "detail": "把 v 改成 0.01 能让 r 接近 1，但那是改了螺旋参数。这里保持 u=v=1，只截断最终步长。"
    }
  ],
  "knobs": [
    {
      "name": "fc",
      "hint": "迁移系数的初值，原文为 2。它决定 Cs 相对当前位置的比例。"
    },
    {
      "name": "攻击半径的收法",
      "hint": "演示用盒宽乘以 0.35(1-t/T)+0.02。终点太小会停在截断前的那个最优点上。"
    }
  ],
  "python": [
    {
      "filename": "seagull_sphere.py",
      "caption": "24 只海鸥。A 从 2 降到 0，螺旋用 u=v=1 的指数半径；三项乘积的位移只保留方向，长度截到收缩半径内。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(101)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nimport math\nn, total = 24, 80\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\nbi = int(np.argmin(fit))\nbest = float(fit[bi])\ng = X[bi].copy()\nfor t in range(total):\n    migrate = 2 - 2 * t / total\n    radius = (hi - lo) * (0.35 * (1 - t / total) + 0.02)\n    for i in range(n):\n        cs = migrate * X[i]\n        theta = float(rng.uniform(1e-6, 2 * math.pi))\n        radius_s = math.exp(theta)\n        xs = radius_s * math.cos(theta)\n        ys = radius_s * math.sin(theta)\n        zs = radius_s * theta\n        spiral = xs * ys * zs\n        ds = np.abs(g - cs)\n        raw = ds * spiral\n        length = float(np.linalg.norm(raw)) + 1e-12\n        cand = np.clip(g + raw / length * min(length, radius), lo, hi)\n        fc = f(cand)\n        X[i] = cand\n        fit[i] = fc\n        if fc < best:\n            best = float(fc)\n            g = cand.copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "sparrow",
    "eagle-strategy",
    "dragonfly"
  ],
  "sources": [
    "Dhiman, G., Kumar, V. Seagull optimization algorithm: Theory and its applications for large-scale industrial engineering problems. Knowledge-Based Systems, 165:169-196, 2019."
  ]
},
{
  "id": "elephant",
  "name": "象群优化",
  "nameEn": "Elephant Herding Optimization",
  "summary": "种群划成若干氏族。普通个体朝本族中心移动，族内最优直接放到 beta 倍的中心上，再用均匀随机点换掉每一族的最差个体。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "象群优化",
    "EHO",
    "elephant herding"
  ],
  "principle": [
    {
      "title": "氏族中心是这一族的坐标平均",
      "paragraphs": [
        "种群按下标切成若干等长的氏族，演示里 24 只大象、4 个氏族、每族 6 只。氏族中心 $c$ 是这一族更新前坐标的算术平均。普通个体的更新是 $x\\leftarrow x+\\alpha\\,\\mathrm{rand}\\odot(c-x)$，$\\alpha$ 取 0.5，rand 按坐标均匀取自 $[0,1]$。这一步是朝中心走一段，不看该个体自己的函数值。",
        "族内函数值最小的那只不走上面的式子，而改成 $x\\leftarrow\\beta c$，$\\beta$ 取 0.1。注意右侧没有「当前位置」也没有「全局最优」：新位置是中心向量乘一个小于 1 的标量，因此一定比中心更靠近坐标原点。这是 2015 年氏族更新里对首领的写法，它把首领拉向原点，而不是拉向单独估计出来的最优点。"
      ],
      "formula": {
        "tex": "x \\leftarrow x+\\alpha\\,\\mathrm{rand}\\odot(c-x),\\quad x_{\\mathrm{best}}\\leftarrow \\beta c",
        "caption": "c 是本氏族的坐标平均。α 约 0.5，β 约 0.1。"
      }
    },
    {
      "title": "分离算子替换族内最差",
      "paragraphs": [
        "每个氏族在普通个体和首领都写出新位置之后，把更新前函数值最差的那只换成搜索盒里的均匀随机点。最差个体若同时也被写成了 $\\beta c$，随机点会盖掉那个位置。族内只有一只时，首领和最差是同一只，分离算子会把刚算出的 $\\beta c$ 丢掉，所以氏族不能太小。",
        "中心、首领和最差都用更新前的坐标和函数值判定，同一族里的移动互不可见，避免边更新边把中心算偏。全部氏族写完后重新评价。"
      ]
    },
    {
      "title": "这个式子在原点处的碗上特别占便宜",
      "paragraphs": [
        "$\\beta c$ 的球函数值是 $\\beta^2\\|c\\|^2$。$\\beta=0.1$ 时，只要氏族中心的范数小于 10，首领的新函数值就小于 1。搜索盒是 $[-5,5]^2$，中心的范数不会超过 $5\\sqrt{2}$，所以一轮之后首领就常常已经低于演示要求的 0.8。这是公式的坐标偏好，不是分离算子碰巧抽中了原点。",
        "若最优点不在原点，$\\beta c$ 仍然把首领拉向 0，氏族中心必须自己已经靠近真最优，首领的那一步才有益。演示不做这个平移，球函数的最小值就在原点。40 轮足够把其余个体也收到中心附近。"
      ],
      "steps": [
        "按固定下标把种群切成氏族，计算每族中心。",
        "普通个体加上 α 倍的朝中心的随机步。",
        "族内最优替换为 β 倍的中心。",
        "用均匀随机点替换每族最差的个体。"
      ]
    }
  ],
  "pros": [
    "每个氏族只需要一次平均，不维护速度或历史最好。",
    "分离算子每轮强制换掉族内最差，氏族不会只剩中心附近的复制品。",
    "α 和 β 的含义直接对应两个式子，没有混合的调度表。"
  ],
  "cons": [
    "首领更新 x←βc 把位置拉向坐标原点，最优点不在原点时这是偏差。",
    "氏族按下标固定分组，个体永远不会换族，族与族只靠分离出来的随机点间接交流。"
  ],
  "pitfalls": [
    {
      "title": "首领也用普通成员的式子",
      "detail": "那会丢掉 βc 这一步。原文对氏族最优用的是中心的缩放，不是朝中心走一小步。"
    },
    {
      "title": "先替换最差再算中心",
      "detail": "中心会被刚放进来的随机点拉动。应先用旧坐标算中心和最差，再同时写出新位置。"
    }
  ],
  "knobs": [
    {
      "name": "α 与 β",
      "hint": "普通个体的步长系数约 0.5，首领的缩放约 0.1。β 越大，首领离原点越远。"
    },
    {
      "name": "氏族大小",
      "hint": "太小则首领和最差经常是同一只，分离算子会盖掉 βc。"
    }
  ],
  "python": [
    {
      "filename": "elephant_sphere.py",
      "caption": "24 头大象分 4 个氏族。普通个体朝氏族中心移动，首领放到 0.1 倍的中心，最差个体随机重置。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(109)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, clans = 24, 4\nclan_size = n // clans\nalpha, beta = 0.5, 0.1\niters = 40\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\nbest = float(fit.min())\nfor _t in range(iters):\n    nxt = X.copy()\n    for c in range(clans):\n        idx = np.arange(c * clan_size, (c + 1) * clan_size)\n        center = X[idx].mean(axis=0)\n        local_best = idx[int(np.argmin(fit[idx]))]\n        local_worst = idx[int(np.argmax(fit[idx]))]\n        for i in idx:\n            if i == local_best:\n                nxt[i] = np.clip(beta * center, lo, hi)\n            else:\n                nxt[i] = np.clip(X[i] + alpha * rng.random(dim) * (center - X[i]), lo, hi)\n        nxt[local_worst] = rng.uniform(lo, hi, size=dim)\n    X = nxt\n    fit = np.array([f(x) for x in X])\n    best = min(best, float(fit.min()))\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "sfla",
    "krill",
    "grasshopper"
  ],
  "sources": [
    "Wang, G.-G., Deb, S., Coelho, L. D. S. Elephant herding optimization. 3rd International Symposium on Computational and Business Intelligence, 2015."
  ]
},
{
  "id": "crayfish",
  "name": "小龙虾优化算法",
  "nameEn": "Crayfish Optimization Algorithm",
  "summary": "温度高于 30 时朝洞穴移动或与另一只抢洞；温度不超过 30 时按摄食量 Q 决定撕碎食物还是以正的摄入系数靠近食物，并且只保留变好的位置。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "小龙虾优化",
    "COA",
    "crayfish"
  ],
  "principle": [
    {
      "title": "夏天：洞穴是两个最优点的中点",
      "paragraphs": [
        "每一代先抽环境温度 $\\mathrm{temp}=20+15\\,\\mathrm{rand}$，落在 20 到 35。洞穴 $x_{\\mathrm{cave}}=(x_g+x_{\\mathrm{cur}})/2$，$x_g$ 是历史上最好的坐标，$x_{\\mathrm{cur}}$ 是当前种群最好的坐标。系数 $C=2-t/T$，从 2 降到接近 0。",
        "温度高于 30 时，若再抽到的随机数小于 0.5，位置改为 $x+C\\,\\mathrm{rand}\\odot(x_{\\mathrm{cave}}-x)$，也就是朝洞穴走一段不超过 $C$ 倍差距的步。否则进入争夺：随机挑另一只 $z$，令 $x\\leftarrow x-x_z+x_{\\mathrm{cave}}$。这一步会同时离开 $z$ 并落向洞穴，幅度可能很大，随后要剪回边界。"
      ],
      "formula": {
        "tex": "x \\leftarrow x+C\\,\\mathrm{rand}\\odot(x_{\\mathrm{cave}}-x),\\quad C=2-t/T",
        "caption": "仅当 temp>30 且随机数小于 0.5。另一半情况用 x-xz+xcave 争夺。"
      }
    },
    {
      "title": "适宜温度下按 Q 决定怎么吃",
      "paragraphs": [
        "温度不超过 30 时计算 $Q=3\\,\\mathrm{rand}\\,f_i/(f_{\\mathrm{best}}+\\varepsilon)$。$Q>2$ 视为食物太大：先把食物坐标乘 $\\exp(-1/Q)$ 缩小，再加一段正弦余弦扰动 $x\\leftarrow x+x_{\\mathrm{food}}(\\cos\\phi-\\sin\\phi)$，$\\phi=2\\pi\\mathrm{rand}$。缩小后的食物若已经靠近原点，这段扰动也很短。",
        "$Q\\le 2$ 时不再撕碎。摄入系数是温度的正态密度，$p=C_1(2\\pi\\sigma^2)^{-1/2}\\exp(-(temp-\\mu)^2/(2\\sigma^2))$，取 $C_1=0.2$、$\\mu=25$、$\\sigma=3$，因此 $p>0$。新位置是 $x_{\\mathrm{food}}+p(x-x_{\\mathrm{food}})$，即落在食物旁边、残差正比于摄入系数。p 很小，所以这一支几乎把龙虾放到历史最优附近。"
      ]
    },
    {
      "title": "贪心选择",
      "paragraphs": [
        "无论哪一支，新位置先剪到 $[-5,5]^2$ 再计算球函数。只有比该个体当前值更小才写回；若同时刷新历史最好，洞穴和食物在后续个体里立刻改用新的 $x_g$。变差的候选直接丢掉。",
        "演示用 24 只、50 代。温度每代只抽一次，所以同一代要么全体过夏天，要么全体觅食。夏天的 C 在后期接近 0，争夺式 $x-x_z+x_{\\mathrm{cave}}$ 仍可能大步跳跃，贪心会把这种跳跃拒掉。"
      ],
      "steps": [
        "抽温度。高于 30 则朝洞穴走或与随机个体争夺洞穴。",
        "否则计算 Q。Q>2 时缩小食物并加正弦余弦扰动。",
        "Q≤2 时用正的摄入系数把位置放到食物附近。",
        "只接受函数值下降的新位置。"
      ]
    }
  ],
  "pros": [
    "夏天和觅食由一个温度阈值切开，式子不会在同一代里混用。",
    "摄入系数来自以 25 为中心的正态密度，数值上始终为正。",
    "贪心选择保证历史最好不会被争夺步覆盖掉。"
  ],
  "cons": [
    "Q 的分母是历史最好的函数值，球函数接近 0 时 Q 会很大，觅食长期走撕碎那一支。",
    "争夺式没有步长系数，两只龙虾距离远时一次更新就贴到边界。"
  ],
  "pitfalls": [
    {
      "title": "洞穴只用全局最优、不加入当前种群最优",
      "detail": "原文的洞穴是两者的中点。只用一个点时，夏天的目标和社会信息重复。"
    },
    {
      "title": "Q≤2 时把摄入系数当成可以是负的学习率",
      "detail": "p 来自正态密度，应当为正。写成可正可负会把龙虾推到食物的反方向。"
    }
  ],
  "knobs": [
    {
      "name": "温度阈值 30",
      "hint": "高于它才使用洞穴。均匀抽在 20 到 35 时，大约三分之一的代是夏天。"
    },
    {
      "name": "C1、μ、σ",
      "hint": "决定适宜温度下的摄入系数。μ=25、σ=3、C1=0.2 时，p 的峰值大约只有百分之几。"
    }
  ],
  "python": [
    {
      "filename": "crayfish_sphere.py",
      "caption": "24 只小龙虾。温度高于 30 时进洞穴或争夺，否则按 Q 撕碎食物或以正摄入系数靠近食物，只接受更优位置。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(127)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nimport math\nn, total = 24, 50\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\ng = X[int(np.argmin(fit))].copy()\nbest = float(fit.min())\nfor t in range(total):\n    shrink = 2 - (t + 1) / total\n    current = X[int(np.argmin(fit))].copy()\n    temp = float(rng.random() * 15 + 20)\n    for i in range(n):\n        if temp > 30:\n            cave = (g + current) / 2\n            if rng.random() < 0.5:\n                cand = X[i] + shrink * rng.random(dim) * (cave - X[i])\n            else:\n                other = int(rng.integers(0, n))\n                cand = X[i] - X[other] + cave\n        else:\n            food_scale = 3 * float(rng.random()) * (fit[i] / (best + 1e-12))\n            sigma, mu, c1 = 3.0, 25.0, 0.2\n            intake = c1 / math.sqrt(2 * math.pi * sigma ** 2) * math.exp(-((temp - mu) ** 2) / (2 * sigma ** 2))\n            food = g.copy()\n            if food_scale > 2:\n                food = np.exp(-1 / (food_scale + 1e-12)) * food\n                phi = 2 * math.pi * float(rng.random())\n                cand = X[i] + food * (math.cos(phi) - math.sin(phi))\n            else:\n                cand = food + intake * (X[i] - food)\n        cand = np.clip(cand, lo, hi)\n        fc = f(cand)\n        if fc < fit[i]:\n            X[i] = cand\n            fit[i] = fc\n            if fc < best:\n                best = float(fc)\n                g = cand.copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "snake",
    "marine-predators",
    "bfo"
  ],
  "sources": [
    "Jia, H., Rao, H., Wen, C., Mirjalili, S. Crayfish optimization algorithm. Artificial Intelligence Review, 2023."
  ]
},
{
  "id": "grasshopper",
  "name": "蚱蜢优化算法",
  "nameEn": "Grasshopper Optimisation Algorithm",
  "summary": "社会力在近处排斥、远处微弱吸引。位置等于收缩系数 c 乘上所有其他个体的社会力，再加上当前目标，距离过小时用下限避免单位向量除零。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "蚱蜢优化",
    "GOA",
    "grasshopper"
  ],
  "principle": [
    {
      "title": "社会力先排斥后吸引",
      "paragraphs": [
        "两只蚱蜢的距离为 $r$ 时，标量社会力是 $s(r)=0.5\\exp(-r/1.5)-\\exp(-r)$。$f=0.5$、$l=1.5$。$r$ 接近 0 时 $s$ 约为 $-0.5$，是排斥；零点大约在 $r=2.08$；更远时 $s$ 为正但很快衰减到接近 0。力的方向用单位向量 $(x_j-x_i)/r$。",
        "距离小于 $10^{-3}$ 时不再用真实距离做除法，改成把距离当作 $10^{-3}$、方向改抽一个随机单位向量。这样 $s(r)$ 仍取有限的排斥值，位置式不会因为两只蚱蜢重合而出现 NaN。"
      ],
      "formula": {
        "tex": "s(r)=0.5\\exp(-r/1.5)-\\exp(-r)",
        "caption": "f=0.5，l=1.5。r 小于 0.001 时改用这个下限，单位向量另抽。"
      }
    },
    {
      "title": "位置式里 c 出现两次",
      "paragraphs": [
        "第 $t$ 代的收缩系数 $c=c_{\\max}-t(c_{\\max}-c_{\\min})/T$，$c_{\\max}=1$，$c_{\\min}=4\\times 10^{-5}$。新坐标直接写成 $x_i=c\\left(\\sum_{j\\neq i} c\\frac{h-l}{2}s(r_{ij})\\frac{x_j-x_i}{r_{ij}}\\right)+\\hat T$，不是在旧坐标上再加一项。",
        "内层的 $c$ 缩放每一对社会力，外层的 $c$ 再缩放总和，目标 $\\hat T$ 是迄今函数值最小的位置。$c$ 接近 1 时社会力能把个体推离目标，$c$ 很小时新位置几乎就是目标本身。"
      ]
    },
    {
      "title": "目标只在出现更小的函数值时移动",
      "paragraphs": [
        "一代里所有个体都用同一个旧目标和同一批旧坐标计算社会力，写完新坐标再统一评价。有个体比目标更小，才把目标坐标改成它。因此目标不会因为社会力把旧的最优个体推走而丢失。",
        "演示用 24 只、50 代，盒宽 $h-l=10$，社会力前的区间系数是 5。二维距离大多落在社会力还没有衰减到 0 的范围里，排斥和吸引都起作用；高维时距离变大，$s(r)$ 会几乎处处接近 0，那时式子退化成「大家坐在目标上」。"
      ],
      "steps": [
        "按线性表更新 c。",
        "对每只蚱蜢累加其他个体的 c·(h-l)/2·s(r)·单位向量。",
        "新位置为 c 乘这个和，再加上历史目标。",
        "若出现更小的函数值，替换目标。"
      ]
    }
  ],
  "pros": [
    "社会力只有 f 和 l 两个常数，近斥远吸的形状是固定的。",
    "目标项单独加上，最好的位置不会被社会力直接覆盖。",
    "c 的上下界决定了从分散到收到目标上的速度。"
  ],
  "cons": [
    "每次迭代是种群的两两循环，评价之外还有 O(n^2) 的距离。",
    "距离一大 s(r) 就接近 0，高维上社会力几乎消失，只剩下目标项。"
  ],
  "pitfalls": [
    {
      "title": "位置写成旧坐标加上社会力",
      "detail": "原文是用目标加上缩放后的社会力，直接替换坐标。加在旧坐标上会变成另一种带惯性的动力学。"
    },
    {
      "title": "距离为零仍做除法",
      "detail": "两只蚱蜢若落在同一点，单位向量的分母是 0。要给距离一个下限。"
    }
  ],
  "knobs": [
    {
      "name": "cmax 与 cmin",
      "hint": "线性从 1 降到 4e-5。cmin 不够小的话，种群停在目标周围的一个壳上。"
    },
    {
      "name": "f 与 l",
      "hint": "0.5 和 1.5 决定舒适距离大约在 2。改变它们会移动斥力和吸力的分界。"
    }
  ],
  "python": [
    {
      "filename": "grasshopper_sphere.py",
      "caption": "24 只蚱蜢。社会力 s(r)=0.5*exp(-r/1.5)-exp(-r)，位置为 c 倍的社会力之和加上历史最优。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(139)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, total = 24, 50\ncmax, cmin = 1.0, 0.00004\nattraction, length_scale = 0.5, 1.5\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\nbi = int(np.argmin(fit))\nbest = float(fit[bi])\ntarget = X[bi].copy()\n\ndef social(dist):\n    return attraction * np.exp(-dist / length_scale) - np.exp(-dist)\n\nfor t in range(total):\n    c = cmax - t * (cmax - cmin) / total\n    nxt = np.zeros_like(X)\n    for i in range(n):\n        force = np.zeros(dim)\n        for j in range(n):\n            if i == j:\n                continue\n            diff = X[j] - X[i]\n            dist = float(np.linalg.norm(diff))\n            if dist < 1e-3:\n                unit = rng.normal(size=dim)\n                unit = unit / (np.linalg.norm(unit) + 1e-12)\n                dist = 1e-3\n            else:\n                unit = diff / dist\n            force += c * ((hi - lo) / 2) * social(dist) * unit\n        nxt[i] = np.clip(c * force + target, lo, hi)\n    X = nxt\n    fit = np.array([f(x) for x in X])\n    bi = int(np.argmin(fit))\n    if fit[bi] < best:\n        best = float(fit[bi])\n        target = X[bi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "dragonfly",
    "elephant",
    "ant-lion"
  ],
  "sources": [
    "Saremi, S., Mirjalili, S., Lewis, A. Grasshopper optimisation algorithm: Theory and application. Advances in Engineering Software, 105:30-47, 2017."
  ]
},
{
  "id": "ant-lion",
  "name": "蚁狮优化算法",
  "nameEn": "Ant Lion Optimizer",
  "summary": "按适应度取反做轮盘赌选一只蚁狮，蚂蚁的随机游走被归一化进围绕蚁狮并随迭代收缩的边界，再与精英蚁狮的游走取平均。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "蚁狮优化",
    "ALO",
    "ant lion"
  ],
  "principle": [
    {
      "title": "轮盘赌用适应度的倒数权重",
      "paragraphs": [
        "最小化时函数值越小越该被选中。权重取 $w_j=f_{\\max}-f_j$，再归一化成概率。这是把适应度反过来：最好的蚁狮权重大，全体差不多时接近均匀。每一只蚂蚁每轮独立抽一次轮盘赌，得到它这一轮要围绕的那只蚁狮。",
        "精英是迄今函数值最小的蚁狮，单独保存坐标。蚂蚁的最终位置是两条游走的平均：一条围绕轮盘赌选中的蚁狮，一条围绕精英。只围绕被抽中的那只时，精英的信息要等它再次被抽中才起作用。"
      ]
    },
    {
      "title": "随机游走归一化到收缩的陷阱里",
      "paragraphs": [
        "游走是长度 18 的 $\\pm 1$ 累积和。记游走各维的最小值为 $a$、最大值为 $b$。第 $t$ 代（从 1 计）先按进度取指数档：$t/T$ 超过 0.1、0.5、0.75、0.9、0.95 时，$w$ 分别取 2、3、4、5、6，否则为 1。收缩因子 $I=10^{w}t/T$。",
        "陷阱的两端由 $\\pm l/I$ 和 $\\pm h/I$ 加到蚁狮坐标上，每一维独立地随机取正负，再排成下端小于上端。若两端挤成同一个点，就改成以蚁狮为中心、半宽 $(h-l)/(2I)$ 的区间，避免归一化时除以 0。游走的最后一步按 $(x-a)/(b-a)$ 线性映射到这个区间。"
      ],
      "formula": {
        "tex": "I=10^{w}\\frac{t}{T}",
        "caption": "w 随 t/T 跨过 0.1、0.5、0.75、0.9、0.95 从 1 增到 6。边界宽度大约是搜索盒除以 I。"
      }
    },
    {
      "title": "蚂蚁更好就替换对应的蚁狮",
      "paragraphs": [
        "蚂蚁位置取两条映射游走的平均，再剪到 $[-5,5]^2$。若蚂蚁 $i$ 的函数值小于蚁狮 $i$，用蚂蚁替换这只蚁狮。这是按同一下标比较，不是每只蚂蚁去和它刚刚围绕的那只比。",
        "若最好的蚁狮刷新了精英，就更新精英坐标。每轮结束把精英写回当前最差的蚁狮，避免精英只活在变量里、下一轮轮盘赌抽不到它。演示用 20 只蚂蚁、20 只蚁狮、80 轮。"
      ],
      "steps": [
        "用 fmax-f 做轮盘赌，为每只蚂蚁选一只蚁狮。",
        "构造 ±1 的累积游走，映射到宽度随 I 收缩的陷阱。",
        "与围绕精英的另一条游走取平均。",
        "蚂蚁优于同下标蚁狮时替换，并保留精英。"
      ]
    }
  ],
  "pros": [
    "收缩因子 I 有明确的分段，陷阱宽度随迭代可预期地变窄。",
    "精英游走和抽中蚁狮的游走各占一半，最好的陷阱不会被轮盘赌完全忽略。",
    "替换规则是蚂蚁对同下标蚁狮，实现时不用再解一对多的冲突。"
  ],
  "cons": [
    "I 在进度超过 0.1 后立刻变成几十，陷阱会突然变窄，前期如果精英还很差，后面只能在那个差的点附近走。",
    "每只蚂蚁每轮两条游走，评价次数是蚂蚁数乘轮数，游走长度另计。"
  ],
  "pitfalls": [
    {
      "title": "最小化时直接用函数值做轮盘赌权重",
      "detail": "函数值越小权重越小，最好的蚁狮几乎不会被选中。权重必须取反或改用名次。"
    },
    {
      "title": "两端随机取正负后不排序",
      "detail": "下界可能大于上界，映射公式仍然能算，但和「陷阱是一个区间」不一致；两端重合时还要避免除以零。"
    }
  ],
  "knobs": [
    {
      "name": "w 的分段",
      "hint": "决定 I 何时从 10^1 跳到 10^2 以上。跳得越早，探索越短。"
    },
    {
      "name": "游走长度",
      "hint": "只使用累积和的最后一步，长度影响的是这一步在自身最小最大之间的相对位置。"
    }
  ],
  "python": [
    {
      "filename": "ant_lion_sphere.py",
      "caption": "20 只蚂蚁、20 只蚁狮。轮盘赌按适应度取反，随机游走映射进收缩边界，再与精英游走平均。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(149)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, total = 20, 80\nants = rng.uniform(lo, hi, size=(n, dim))\nlions = rng.uniform(lo, hi, size=(n, dim))\nant_fit = np.array([f(x) for x in ants])\nlion_fit = np.array([f(x) for x in lions])\nelite_i = int(np.argmin(lion_fit))\nelite = lions[elite_i].copy()\nbest = float(lion_fit[elite_i])\nif float(ant_fit.min()) < best:\n    best = float(ant_fit.min())\n    elite = ants[int(np.argmin(ant_fit))].copy()\n\ndef roulette(values):\n    weights = values.max() - values + 1e-12\n    probs = weights / weights.sum()\n    return int(rng.choice(len(values), p=probs))\n\ndef walk(center, factor):\n    steps = 18\n    path = np.cumsum(rng.choice(np.array([-1.0, 1.0]), size=(steps, dim)), axis=0)\n    lower = path.min(axis=0)\n    upper = path.max(axis=0)\n    left = np.empty(dim)\n    right = np.empty(dim)\n    for j in range(dim):\n        a = center[j] + (lo / factor if rng.random() < 0.5 else -lo / factor)\n        b = center[j] + (hi / factor if rng.random() < 0.5 else -hi / factor)\n        if a > b:\n            a, b = b, a\n        if b - a < 1e-8:\n            half = (hi - lo) / (2 * factor)\n            a, b = center[j] - half, center[j] + half\n        left[j], right[j] = a, b\n    span = np.maximum(upper - lower, 1e-9)\n    return (path[-1] - lower) * (right - left) / span + left\n\nfor t in range(1, total + 1):\n    ratio = t / total\n    if ratio > 0.95:\n        width = 6\n    elif ratio > 0.9:\n        width = 5\n    elif ratio > 0.75:\n        width = 4\n    elif ratio > 0.5:\n        width = 3\n    elif ratio > 0.1:\n        width = 2\n    else:\n        width = 1\n    factor = (10 ** width) * ratio\n    for i in range(n):\n        chosen = roulette(lion_fit)\n        pos = np.clip((walk(lions[chosen], factor) + walk(elite, factor)) / 2, lo, hi)\n        ants[i] = pos\n        ant_fit[i] = f(pos)\n    for i in range(n):\n        if ant_fit[i] < lion_fit[i]:\n            lions[i] = ants[i].copy()\n            lion_fit[i] = ant_fit[i]\n    elite_i = int(np.argmin(lion_fit))\n    if lion_fit[elite_i] < best:\n        best = float(lion_fit[elite_i])\n        elite = lions[elite_i].copy()\n    worst = int(np.argmax(lion_fit))\n    lions[worst] = elite.copy()\n    lion_fit[worst] = best\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "dragonfly",
    "grasshopper",
    "marine-predators"
  ],
  "sources": [
    "Mirjalili, S. The ant lion optimizer. Advances in Engineering Software, 83:80-98, 2015."
  ]
},
{
  "id": "dragonfly",
  "name": "蜻蜓算法",
  "nameEn": "Dragonfly Algorithm",
  "summary": "有邻居时，步向量由分离、对齐、结队、食物吸引、天敌排斥和惯性加权相加；半径内没有邻居时改走一步截断后的 Lévy 飞行。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "蜻蜓算法",
    "DA",
    "dragonfly"
  ],
  "principle": [
    {
      "title": "五个行为都是向量，再加惯性",
      "paragraphs": [
        "半径内的邻居集合记为 $N_i$。分离 $S=-\\sum(x_i-x_j)/|N_i|$，对齐 $A$ 是邻居速度的平均，结队 $C$ 是邻居位置的平均减去 $x_i$，食物 $F=x_{\\mathrm{food}}-x_i$，天敌 $E=x_i-x_{\\mathrm{enemy}}$。天敌取当前种群里函数值最差的位置，所以 $E$ 指向离开最差个体的方向；食物是历史最优点。原文把天敌项写成 $x^-+x$，这里改成 $x-x^-$，使正的权重确实是排斥而不是再加一个位置向量。",
        "步向量 $\\Delta x=sS+aA+cC+fF+eE+w\\Delta x_{\\mathrm{old}}$。分离、对齐、结队的权重每轮在 $(0,0.1)$ 里均匀抽取，惯性 $w$ 从 0.9 降到 0.3，食物权重从 0.15 增到 1.35，天敌权重从 0.12 降到 0。$\\Delta x$ 按分量截到 $[-1.5,1.5]$，新位置是旧位置加这个步向量。"
      ],
      "formula": {
        "tex": "\\Delta x \\leftarrow sS+aA+cC+fF+eE+w\\Delta x",
        "caption": "S、A、C 只用半径内的邻居。没有邻居时不用这个式子，改走 Lévy。"
      }
    },
    {
      "title": "没有邻居就走 Lévy",
      "paragraphs": [
        "若半径内一只邻居都没有，用 Mantegna 方法抽 $\\beta=1.5$ 的 Lévy 向量，分量截到 $[-4,4]$，位移取 $0.05$ 倍的该向量。这一步的目的是让落单的蜻蜓离开当前点，而不是停住。新的速度记成这个位移，下一轮如果有了邻居，惯性项接得上。",
        "半径从 8 线性收到大约 2.8。搜索盒宽度是 10，前期大多数蜻蜓都有邻居，五个行为起作用；后期半径变小，落单的那些改走 Lévy。半径若从一开始就很小，种群在初始时刻几乎全走 Lévy，分离和对齐没有机会出现。"
      ]
    },
    {
      "title": "食物是历史最好，天敌是当前最差",
      "paragraphs": [
        "一代的步向量全部用更新前的坐标和速度计算，写完再评价。历史最好只在出现更小函数值时替换，所以食物坐标不会因为那只蜻蜓下一步被社会力推走而丢掉。天敌每代都改成当前最差的位置。",
        "演示用 22 只蜻蜓、70 轮。分离项除以邻居数，避免邻居一多，$S$ 的长度随种群线性涨、把截断前的步向量完全占满。"
      ],
      "steps": [
        "用当前半径找邻居。",
        "有邻居：五个向量按权重相加，再加上惯性，并截断步长。",
        "无邻居：走一步截断后的 Lévy。",
        "用新的函数值更新历史食物和当前天敌。"
      ]
    }
  ],
  "pros": [
    "五种行为和一种惯性写在同一个线性组合里，每一项的权重可以单独调度。",
    "没有邻居时有明确的 Lévy 后备，不会出现步长为零的空转。",
    "食物用历史最好，最优点不会被下一轮的社会力直接抹掉。"
  ],
  "cons": [
    "半径是绝对距离，换搜索盒就要重设，否则要么永远没有邻居，要么所有个体永远互为邻居。",
    "食物权重若一直很大，结队和分离被压过，算法退化成朝一个点的速度追踪。"
  ],
  "pitfalls": [
    {
      "title": "天敌项用最差位置加上当前坐标",
      "detail": "两项量纲相同但和式指向一个与「离开天敌」无关的方向。这里用当前位置减天敌位置。"
    },
    {
      "title": "半径取得比盒宽还小一个数量级",
      "detail": "初始种群几乎没有邻居，整个运行都是 Lévy 随机游走，五个行为的权重没有作用。"
    }
  ],
  "knobs": [
    {
      "name": "半径",
      "hint": "从 8 收到约 2.8。前期必须大到能形成邻居。"
    },
    {
      "name": "食物权重",
      "hint": "从 0.15 增到 1.35。增大得越快，种群越早贴到历史最优上。"
    }
  ],
  "python": [
    {
      "filename": "dragonfly_sphere.py",
      "caption": "22 只蜻蜓。有邻居时组合分离、对齐、结队、食物和天敌；没有邻居时走 Lévy。半径从 8 逐渐减小。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(157)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nimport math\nn, total = 22, 70\nX = rng.uniform(lo, hi, size=(n, dim))\nV = rng.uniform(-0.5, 0.5, size=(n, dim))\nfit = np.array([f(x) for x in X])\nbi = int(np.argmin(fit))\nbest = float(fit[bi])\nfood = X[bi].copy()\nenemy = X[int(np.argmax(fit))].copy()\n\ndef levy(beta=1.5):\n    num = math.gamma(1 + beta) * math.sin(math.pi * beta / 2)\n    den = math.gamma((1 + beta) / 2) * beta * 2 ** ((beta - 1) / 2)\n    sigma = (num / den) ** (1 / beta)\n    u = rng.normal(0, sigma, size=dim)\n    v = rng.normal(0, 1, size=dim)\n    return u / (np.abs(v) ** (1 / beta) + 1e-12)\n\nfor t in range(total):\n    inertia = 0.9 - 0.6 * t / total\n    radius = 8 * (1 - 0.65 * t / total)\n    food_w = 0.15 + 1.2 * (t / total)\n    enemy_w = 0.12 * (1 - t / total)\n    nxt = X.copy()\n    vel = V.copy()\n    for i in range(n):\n        dist = np.linalg.norm(X - X[i], axis=1)\n        neigh = np.where((dist > 0) & (dist <= radius))[0]\n        if len(neigh) == 0:\n            step = np.clip(levy(), -4, 4)\n            vel[i] = 0.05 * step\n            nxt[i] = np.clip(X[i] + vel[i], lo, hi)\n        else:\n            others = X[neigh]\n            separate = -np.sum(X[i] - others, axis=0) / len(neigh)\n            align = np.mean(V[neigh], axis=0)\n            cohere = np.mean(others, axis=0) - X[i]\n            toward_food = food - X[i]\n            away_enemy = X[i] - enemy\n            delta = 0.1 * float(rng.random()) * separate\n            delta = delta + 0.1 * float(rng.random()) * align\n            delta = delta + 0.1 * float(rng.random()) * cohere\n            delta = delta + food_w * toward_food\n            delta = delta + enemy_w * away_enemy\n            delta = delta + inertia * V[i]\n            delta = np.clip(delta, -1.5, 1.5)\n            vel[i] = delta\n            nxt[i] = np.clip(X[i] + delta, lo, hi)\n    X, V = nxt, vel\n    fit = np.array([f(x) for x in X])\n    bi = int(np.argmin(fit))\n    enemy = X[int(np.argmax(fit))].copy()\n    if fit[bi] < best:\n        best = float(fit[bi])\n        food = X[bi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "grasshopper",
    "ant-lion",
    "wolf-pack"
  ],
  "sources": [
    "Mirjalili, S. Dragonfly algorithm: a new meta-heuristic optimization technique for solving single-objective, discrete, and multi-objective problems. Neural Computing and Applications, 27:1053-1073, 2016."
  ]
},
{
  "id": "marine-predators",
  "name": "海洋捕食者算法",
  "nameEn": "Marine Predators Algorithm",
  "summary": "精英矩阵是当前最优行的重复。前三分之一代用布朗运动高速追，中间一代种群对半分别用 Lévy 和布朗，最后三分之一用 Lévy 低速收拢，并以 FADs=0.2 重启少数坐标。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "海洋捕食者",
    "MPA",
    "marine predators"
  ],
  "principle": [
    {
      "title": "精英是最优行复制 n 次",
      "paragraphs": [
        "维护一个历史最优向量。每一代开始把它复制成 $n$ 行，得到精英矩阵，第 $i$ 个猎物对应第 $i$ 行，各行相同。布朗向量 $R_B$ 的分量是标准正态，Lévy 向量 $R_L$ 用 Mantegna 方法、$\\beta=1.5$。步长系数 $P=0.5$。",
        "另一个随时间变化的标量是 $\\mathrm{CF}=(1-t/T)^{2t/T}$。它在前期接近 1，结束时为 0，用在后两段里把精英附近的步子缩小。猎物更新后如果新函数值更差，就退回旧位置，这是原文的记忆保存。"
      ],
      "formula": {
        "tex": "\\mathrm{CF}=(1-t/T)^{2t/T}",
        "caption": "P=0.5，FADs=0.2。CF 只乘在第二段后半和第三段的步长上。"
      }
    },
    {
      "title": "三段的步长不一样",
      "paragraphs": [
        "进度 $t/T<1/3$ 时全体高速：$s=R_B\\odot(E-R_B\\odot x)$，然后 $x\\leftarrow x+P\\,\\mathrm{rand}\\odot s$。进度在 $1/3$ 和 $2/3$ 之间时种群对半：前一半 $s=R_L\\odot(E-R_L\\odot x)$，$x\\leftarrow x+P\\,\\mathrm{rand}\\odot s$；后一半 $s=R_B\\odot(R_B\\odot E-x)$，$x\\leftarrow E+P\\cdot\\mathrm{CF}\\odot s$。",
        "进度达到 $2/3$ 之后全体改成低速 Lévy：$s=R_L\\odot(R_L\\odot E-x)$，$x\\leftarrow E+P\\cdot\\mathrm{CF}\\odot s$。三段的新位置都剪回 $[-5,5]^2$。Lévy 的重尾在剪裁之前可能很大，剪裁保证坐标留在盒子里，记忆保存再决定要不要留下这一步。"
      ]
    },
    {
      "title": "FADs 重启少数维",
      "paragraphs": [
        "位置和记忆更新之后做涡流与鱼群聚集装置。对每个猎物再抽一个均匀数，小于 FADs=0.2 时，每个坐标以 0.5 的概率换成盒子里的均匀随机数，相当于重启少数维；否则 $x\\leftarrow x+(0.2(1-r)+r)(x_{r_1}-x_{r_2})$，用两只随机猎物的差做一小步。这一步同样只在函数值下降时保留。",
        "演示用 24 个猎物、70 代。精英在每一代的捕食和 FADs 都结束之后，用当前种群的最小值更新。因为有记忆，精英对应的函数值不会回退。"
      ],
      "steps": [
        "用历史最优复制出精英矩阵，并计算 CF。",
        "按 t/T 落入三段之一，使用布朗或 Lévy 步。",
        "变差则退回旧位置。",
        "以概率 0.2 重启部分坐标，否则朝两只随机猎物的差移动。"
      ]
    }
  ],
  "pros": [
    "三段的分界只看 t/T，布朗和 Lévy 不会在同一只猎物上叠加。",
    "CF 把后段步长收到精英附近，前段仍用不乘 CF 的布朗步探索。",
    "FADs 只改一部分坐标，不是把整个向量重新均匀抽样。"
  ],
  "cons": [
    "Lévy 和布朗的乘积在剪裁前数值很大，边界附近的猎物经常被剪到同一个角上。",
    "精英是单一向量的复制，种群里第二好的位置除了 FADs 的差分项之外没有单独的吸引子。"
  ],
  "pitfalls": [
    {
      "title": "三段都乘上 CF",
      "detail": "第一段的高速布朗步如果乘 CF，前期步长被压小，和「高速比」的分段假设相反。"
    },
    {
      "title": "FADs 触发时重抽全部坐标",
      "detail": "那是随机重启整个个体。原文这一支只沿随机选中的维跳到盒子里的新值。"
    }
  ],
  "knobs": [
    {
      "name": "P 与 FADs",
      "hint": "步长系数 0.5，装置概率 0.2。FADs 再大，记忆里的好位置更常被部分重启打断。"
    },
    {
      "name": "分段点 1/3 和 2/3",
      "hint": "决定布朗段、混合段、Lévy 段各占多少代。"
    }
  ],
  "python": [
    {
      "filename": "marine_predators_sphere.py",
      "caption": "24 个猎物、70 代。前三分之一布朗高速，中间对半，后三分之一 Lévy；FADs=0.2 时重启部分坐标。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(163)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nimport math\nn, total = 24, 70\nstep_scale, fads = 0.5, 0.2\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\nbi = int(np.argmin(fit))\nbest = float(fit[bi])\nelite = X[bi].copy()\n\ndef levy(beta=1.5):\n    num = math.gamma(1 + beta) * math.sin(math.pi * beta / 2)\n    den = math.gamma((1 + beta) / 2) * beta * 2 ** ((beta - 1) / 2)\n    sigma = (num / den) ** (1 / beta)\n    u = rng.normal(0, sigma, size=dim)\n    v = rng.normal(0, 1, size=dim)\n    return u / (np.abs(v) ** (1 / beta) + 1e-12)\n\nfor t in range(1, total + 1):\n    cf = (1 - t / total) ** (2 * t / total)\n    nxt = X.copy()\n    ratio = t / total\n    for i in range(n):\n        if ratio < 1 / 3:\n            brown = rng.normal(0, 1, size=dim)\n            steps = brown * (elite - brown * X[i])\n            nxt[i] = X[i] + step_scale * rng.random(dim) * steps\n        elif ratio < 2 / 3:\n            if i < n // 2:\n                rl = levy()\n                steps = rl * (elite - rl * X[i])\n                nxt[i] = X[i] + step_scale * rng.random(dim) * steps\n            else:\n                brown = rng.normal(0, 1, size=dim)\n                steps = brown * (brown * elite - X[i])\n                nxt[i] = elite + step_scale * cf * steps\n        else:\n            rl = levy()\n            steps = rl * (rl * elite - X[i])\n            nxt[i] = elite + step_scale * cf * steps\n    nxt = np.clip(nxt, lo, hi)\n    for i in range(n):\n        fi = f(nxt[i])\n        if fi < fit[i]:\n            X[i] = nxt[i]\n            fit[i] = fi\n    for i in range(n):\n        if rng.random() < fads:\n            mask = rng.random(dim) < 0.5\n            cand = X[i].copy()\n            if np.any(mask):\n                cand[mask] = rng.uniform(lo, hi, size=int(np.sum(mask)))\n        else:\n            r1 = int(rng.integers(0, n))\n            r2 = int(rng.integers(0, n))\n            mix = fads * (1 - float(rng.random())) + float(rng.random())\n            cand = X[i] + mix * (X[r1] - X[r2])\n        cand = np.clip(cand, lo, hi)\n        fi = f(cand)\n        if fi < fit[i]:\n            X[i] = cand\n            fit[i] = fi\n    bi = int(np.argmin(fit))\n    if fit[bi] < best:\n        best = float(fit[bi])\n        elite = X[bi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "eagle-strategy",
    "krill",
    "crayfish"
  ],
  "sources": [
    "Faramarzi, A., Heidarinejad, M., Mirjalili, S., Gandomi, A. H. Marine Predators Algorithm: A nature-inspired metaheuristic. Expert Systems with Applications, 152:113377, 2020."
  ]
},
{
  "id": "butterfly",
  "name": "蝴蝶优化算法",
  "nameEn": "Butterfly Optimization Algorithm",
  "summary": "香味等于感知形态 c 乘刺激强度的幂。随机数小于 0.8 时朝全局最优做全局步，否则用两只随机蝴蝶做局部步，幂指数从 0.1 增到 0.3。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "蝴蝶优化",
    "BOA",
    "butterfly optimization"
  ],
  "principle": [
    {
      "title": "香味用平移后仍为正的刺激",
      "paragraphs": [
        "刺激强度取球函数值的绝对值再加 $10^{-12}$，因此 $I>0$。香味 $f_r=c I^{a}$，$c=0.01$。幂 $a$ 从 0.1 线性增到 0.3。$I$ 在 1 附近时 $I^a$ 也接近 1，香味大约就是 0.01；函数值很大时，因为幂远小于 1，香味增长得很慢。",
        "切换概率 $p=0.8$。每只蝴蝶先抽一个均匀数，小于 $p$ 走全局步，否则走局部步。$p$ 不随迭代变化，变化的是 $a$ 和当前的全局最优位置。"
      ],
      "formula": {
        "tex": "f_r=c I^{a},\\quad a:0.1\\rightarrow 0.3",
        "caption": "c=0.01，p=0.8。I 取 |f|+1e-12，避免 0 的幂和负值。"
      }
    },
    {
      "title": "全局步和局部步",
      "paragraphs": [
        "全局步是 $x\\leftarrow x+(r^2 x_{\\mathrm{best}}-x)f_r$，$r$ 是一个均匀随机数，所以 $r^2 x_{\\mathrm{best}}$ 落在原点和当前最优之间的线段上。香味只有约 0.01，每一步只消化这段差距的大约百分之一，需要上百次迭代才收得拢。",
        "局部步是 $x\\leftarrow x+(r^2 x_j-x_k)f_r$，$j$ 和 $k$ 是两只均匀抽取的蝴蝶，可以抽到自己。这一步的方向不看函数值，长度仍乘香味，所以通常比全局步更小、更杂。两段新位置都剪回边界。"
      ]
    },
    {
      "title": "顺序更新仍然跟踪历史最好",
      "paragraphs": [
        "演示按蝴蝶下标顺序更新：前面的蝴蝶已经移动，后面的局部步可能用到新坐标。香味则用该蝴蝶更新前的函数值。这种顺序和「全体用旧种群同时移动」差一个节拍，球函数上不影响能否进到 0.8 以下。",
        "每轮结束后用种群最小值刷新历史最优。种群 22、迭代 200。$c$ 若改到 0.1 以上，同样的式子会快很多，但那就不是原文的感知形态了。"
      ],
      "steps": [
        "用 |f| 计算香味 c·I^a。",
        "以概率 0.8 执行 x+(r^2 xbest-x)·香味。",
        "否则执行 x+(r^2 xj-xk)·香味。",
        "剪裁到边界后更新历史最优。a 从 0.1 增至 0.3。"
      ]
    }
  ],
  "pros": [
    "全局和局部只由一个概率 p 切换，两套式子都乘同一个香味。",
    "c 和 a 的范围是原文的数值：0.01，以及 0.1 到 0.3。",
    "刺激取绝对值后，最小化问题不必再把目标改成最大化。"
  ],
  "cons": [
    "c=0.01 让每一步都很短，迭代次数要比步长更大的群体算法多一截。",
    "局部步随机选两只蝴蝶，不比较它们谁更好，可能朝更差的一只移动。"
  ],
  "pitfalls": [
    {
      "title": "刺激直接用可能为负的函数值再取非整数幂",
      "detail": "负数的非整数次方在实数里没有定义。球函数非负，这里仍取绝对值并加小量。"
    },
    {
      "title": "把 r^2 xbest 理解成随机缩放的步长而不是目标点",
      "detail": "全局步是朝 r^2 xbest 这个点移动香味比例的一段，不是在 xbest 上乘一个随机速度。"
    }
  ],
  "knobs": [
    {
      "name": "c 与 a",
      "hint": "c 固定 0.01。a 从 0.1 增到 0.3，决定刺激压到香味时的弯曲程度。"
    },
    {
      "name": "p",
      "hint": "走全局步的概率，原文常用 0.8。降到 0.5 时局部随机步会占掉一半迭代。"
    }
  ],
  "python": [
    {
      "filename": "butterfly_sphere.py",
      "caption": "22 只蝴蝶、200 轮。香味 c·I^a，c=0.01，a 从 0.1 到 0.3；概率 0.8 走全局步，否则走局部步。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(179)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, total = 22, 200\nsense, switch = 0.01, 0.8\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\nbi = int(np.argmin(fit))\nbest = float(fit[bi])\ng = X[bi].copy()\nfor t in range(total):\n    power = 0.1 + 0.2 * t / max(total - 1, 1)\n    for i in range(n):\n        stimulus = abs(fit[i]) + 1e-12\n        fragrance = sense * stimulus ** power\n        r = float(rng.random())\n        if rng.random() < switch:\n            cand = X[i] + (r ** 2 * g - X[i]) * fragrance\n        else:\n            j = int(rng.integers(0, n))\n            k = int(rng.integers(0, n))\n            cand = X[i] + (r ** 2 * X[j] - X[k]) * fragrance\n        X[i] = np.clip(cand, lo, hi)\n        fit[i] = f(X[i])\n    bi = int(np.argmin(fit))\n    if fit[bi] < best:\n        best = float(fit[bi])\n        g = X[bi].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "cat-swarm",
    "seagull",
    "snake"
  ],
  "sources": [
    "Arora, S., Singh, S. Butterfly optimization algorithm: a novel approach for global optimization. Soft Computing, 23:715-734, 2019."
  ]
},
{
  "id": "krill",
  "name": "磷虾群算法",
  "nameEn": "Krill Herd",
  "summary": "位移是时间步长乘上三部分：邻居和最优引起的诱导运动、指向食物中心与个体记忆的觅食、以及随迭代衰减的物理扩散。",
  "family": "群体智能",
  "tasks": [
    "continuous"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "磷虾群",
    "KH",
    "krill herd"
  ],
  "principle": [
    {
      "title": "诱导运动指向最优，并带一点邻居",
      "paragraphs": [
        "记当前历史最优为 $x_b$。第 $i$ 只磷虾的目标分量是 $C_{\\mathrm{best}} K_{i,b}(x_b-x_i)/\\|x_b-x_i\\|$，其中 $K_{i,b}$ 是 $(f_i-f_b)$ 除以本代最差与历史最好的差，截到 $[0,1]$，$C_{\\mathrm{best}}=2(\\mathrm{rand}+t/T)$。函数值已经等于最好的那一只，这一项为 0。",
        "再加一个局部项：感知距离取该个体到其他个体平均距离的 0.6 倍，距离之内的邻居贡献 $K_{ij}(x_j-x_i)/\\|x_j-x_i\\|$，$K_{ij}=(f_i-f_j)$ 用同一个跨度归一，然后除以邻居数。邻居比自己好时 $K_{ij}>0$，这一项朝它移动。诱导速度是 $N^{\\max}$ 乘上这两项之和，再加上 $\\omega_n$ 倍的上一代诱导速度。"
      ],
      "formula": {
        "tex": "N = N^{\\max}(\\alpha_{\\mathrm{local}}+\\alpha_{\\mathrm{target}})+\\omega_n N_{\\mathrm{old}}",
        "caption": "目标项的方向是历史最优。感知距离内没有邻居时，局部项为 0。"
      }
    },
    {
      "title": "觅食指向食物中心和自己的历史最好",
      "paragraphs": [
        "食物中心是全体坐标的加权平均，权重为 $1/(f_i+\\varepsilon)$。函数值小的磷虾把中心拉向自己，所以在球函数上这个中心比算术平均更靠近原点。食物项是 $C_{\\mathrm{food}} K_{i,\\mathrm{food}}(x_{\\mathrm{food}}-x_i)/\\|\\cdot\\|$，$C_{\\mathrm{food}}=2(1-t/T)$，$K_{i,\\mathrm{food}}$ 截到 $[-1,1]$。",
        "再加上指向该磷虾历史最好位置的单位向量。觅食速度是 $V_f$ 乘这两项，加上 $\\omega_f$ 倍的上一代觅食速度。$\\omega_n=\\omega_f=0.4$。物理扩散是 $D^{\\max}(1-t/T)$ 乘一个 $[-1,1]^d$ 的均匀向量，不带惯性。"
      ]
    },
    {
      "title": "时间步长 0.2，幅度按盒子宽度放大",
      "paragraphs": [
        "位置更新是 $x\\leftarrow x+\\Delta t(N+F+D)$，$\\Delta t=0.2$。Gandomi 和 Alavi 取 $N^{\\max}=0.01$、$V_f=0.02$、$D^{\\max}=0.005$，那是为很长的迭代准备的小位移。这里区间宽度是 10，短演示里保持 $V_f=2N^{\\max}$、$D^{\\max}=0.5N^{\\max}$ 的比例，但把 $N^{\\max}$ 设成区间宽度的 0.06，否则 100 步走不完 $[-5,5]$。",
        "三项相加后剪回边界。历史最好和每只磷虾自己的历史最好都只在函数值下降时更新。种群 22、迭代 100。扩散项在最后一代变为 0，剩下的是诱导和觅食。"
      ],
      "steps": [
        "用倒数适应度计算食物中心。",
        "诱导速度指向历史最优，并加上感知距离内的邻居项。",
        "觅食速度指向食物中心和个体历史最好。",
        "加上衰减的随机扩散，位移为 0.2 倍的三者之和。"
      ]
    }
  ],
  "pros": [
    "诱导、觅食、扩散三项分开，每一项有自己的幅度和惯性。",
    "食物中心用倒数适应度加权，比算术平均更靠近当前较好的个体。",
    "扩散系数乘 (1-t/T)，最后阶段不再加随机位移。"
  ],
  "cons": [
    "原文的 0.01 量级幅度是为长迭代设计的，短运行必须按搜索区间放大，否则看起来像没有移动。",
    "每个个体都要扫一遍邻居，复杂度和两两距离相同。"
  ],
  "pitfalls": [
    {
      "title": "食物中心用算术平均",
      "detail": "那会把差的磷虾和最好的磷虾当成一样重。最小化时应使用倒数函数值作为权重。"
    },
    {
      "title": "距离为零仍做单位化",
      "detail": "某只磷虾已经和历史最优重合时，目标方向的分母是 0。分母要加一个小量。"
    }
  ],
  "knobs": [
    {
      "name": "Nmax、Vf、Dmax",
      "hint": "演示按盒子宽度 10 取 0.6、1.2、0.3，比例接近原文的 0.01、0.02、0.005。"
    },
    {
      "name": "dt 与惯性",
      "hint": "时间步长 0.2，诱导和觅食的惯性都是 0.4。"
    }
  ],
  "python": [
    {
      "filename": "krill_sphere.py",
      "caption": "22 只磷虾、100 步。位移为 0.2 乘诱导、觅食和衰减扩散；食物中心按倒数适应度加权。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(191)\n\ndef f(x):\n    return float(np.sum(np.square(x)))\n\nlo = -5.0\nhi = 5.0\ndim = 2\n\nn, total = 22, 100\ndt = 0.2\nwidth = hi - lo\nnmax = 0.06 * width\nforage_speed = 0.12 * width\ndiffuse_max = 0.03 * width\ninertia_n, inertia_f = 0.4, 0.4\nX = rng.uniform(lo, hi, size=(n, dim))\nfit = np.array([f(x) for x in X])\ninduced = np.zeros_like(X)\nforaging = np.zeros_like(X)\npersonal = X.copy()\npersonal_fit = fit.copy()\nbi = int(np.argmin(fit))\nbest = float(fit[bi])\ng = X[bi].copy()\nfor t in range(total):\n    inv = 1.0 / (fit + 1e-12)\n    food = (inv[:, None] * X).sum(axis=0) / inv.sum()\n    food_value = f(food)\n    worst = float(fit.max())\n    span = max(worst - best, 1e-12)\n    progress = t / total\n    new_n = np.zeros_like(X)\n    new_f = np.zeros_like(X)\n    for i in range(n):\n        to_best = g - X[i]\n        dist_best = float(np.linalg.norm(to_best)) + 1e-12\n        kib = float(np.clip((fit[i] - best) / span, 0.0, 1.0))\n        attract = 2 * (float(rng.random()) + progress) * kib * (to_best / dist_best)\n        dists = np.linalg.norm(X - X[i], axis=1)\n        positive = dists[dists > 0]\n        sense = float(np.mean(positive)) * 0.6 if len(positive) else 1.0\n        neigh = np.where((dists > 0) & (dists < sense))[0]\n        local = np.zeros(dim)\n        if len(neigh):\n            for j in neigh:\n                kij = (fit[i] - fit[j]) / span\n                diff = X[j] - X[i]\n                local = local + kij * diff / (np.linalg.norm(diff) + 1e-12)\n            local = local / len(neigh)\n        new_n[i] = nmax * (local + attract) + inertia_n * induced[i]\n        to_food = food - X[i]\n        kif = float(np.clip((fit[i] - food_value) / span, -1.0, 1.0))\n        beta = 2 * (1 - progress) * kif * to_food / (np.linalg.norm(to_food) + 1e-12)\n        to_personal = personal[i] - X[i]\n        beta = beta + to_personal / (np.linalg.norm(to_personal) + 1e-12)\n        new_f[i] = forage_speed * beta + inertia_f * foraging[i]\n    diffusion = diffuse_max * (1 - progress) * rng.uniform(-1, 1, size=X.shape)\n    X = np.clip(X + dt * (new_n + new_f + diffusion), lo, hi)\n    induced, foraging = new_n, new_f\n    fit = np.array([f(x) for x in X])\n    improved = fit < personal_fit\n    personal[improved] = X[improved]\n    personal_fit[improved] = fit[improved]\n    bi = int(np.argmin(fit))\n    if fit[bi] < best:\n        best = float(fit[bi])\n        g = X[bi].copy()\n    pb = int(np.argmin(personal_fit))\n    if personal_fit[pb] < best:\n        best = float(personal_fit[pb])\n        g = personal[pb].copy()\nprint(\"best\", round(float(best), 6))\n"
    }
  ],
  "related": [
    "bfo",
    "elephant",
    "marine-predators"
  ],
  "sources": [
    "Gandomi, A. H., Alavi, A. H. Krill herd: A new bio-inspired optimization algorithm. Communications in Nonlinear Science and Numerical Simulation, 17(12):4831-4845, 2012."
  ]
},
{
  "id": "aco",
  "name": "蚁群优化",
  "nameEn": "Ant Colony Optimization",
  "summary": "蚂蚁按信息素和启发式的乘积选下一条边，走完全程后按路线质量更新信息素，差的边被蒸发掉。",
  "family": "群体智能",
  "tasks": [
    "combinatorial",
    "routing",
    "scheduling",
    "feature"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "蚁群",
    "ACO",
    "ACS",
    "ant system"
  ],
  "principle": [
    {
      "title": "边上的概率",
      "paragraphs": [
        "信息素 τ 记在边上，启发式 η 通常是距离的倒数。蚂蚁在城市 i 选择未访问城市 j 的概率正比于 $τ_{ij}^α η_{ij}^β$。α 大，更跟从过去的蚂蚁；β 大，更像最近邻。α = β = 0 时就是在未访问城市里均匀随机。",
        "每只蚂蚁都走成一条完整回路。这是构造，不是在一条回路上改边。和 GRASP 的差别是：信息素会留下来，下一轮的构造分布被上一轮的好路线改写。"
      ],
      "formula": {
        "tex": "P(j\\mid i)\\propto \\tau_{ij}^{\\alpha}\\eta_{ij}^{\\beta}",
        "caption": "只在尚未访问的城市上归一化。示例 α = 1，β = 2。"
      }
    },
    {
      "title": "蒸发和沉积",
      "paragraphs": [
        "每一轮先把所有信息素乘上 (1-ρ)，ρ 是蒸发率。然后本轮的蚂蚁按 1/长度 往自己走过的边上加信息素。短路线留下更多。只让最短的那只蚂蚁沉积，就是精英或蚁群系统的做法，收敛更快，也更容易早熟。",
        "信息素要有下界，否则没走过的边概率变成 0，以后再也不会被试。示例给 τ 一个很小的正下界。"
      ],
      "formula": {
        "tex": "\\tau_{ij}\\leftarrow (1-\\rho)\\tau_{ij}+\\sum_{k}\\frac{1}{L_k}",
        "caption": "L_k 是第 k 只蚂蚁的回路长度。只对它走过的边累加。"
      }
    },
    {
      "title": "示例",
      "paragraphs": [
        "10 座城市，蚂蚁数等于城市数，每只从一个城市出发。30 轮之后打印见过的最短回路。选择是随机的，信息素把走通过的短边放大，差边则被蒸发。读的时候把这一段和同页公式对着看。"
      ]
    }
  ],
  "pros": [
    "自然适合顺序构造：路线、调度和工作排序都能写成「下一站选谁」。",
    "信息素是跨轮的记忆，比每轮独立的 GRASP 更会积累。",
    "启发式 η 可以把问题知识放进构造，而不改更新公式。"
  ],
  "cons": [
    "边数一多，信息素矩阵就是稠密的。",
    "α、β、ρ 一起决定探索，没有一个像温度那样单旋钮。"
  ],
  "pitfalls": [
    {
      "title": "蒸发率设成 0",
      "detail": "早期的随机路线永远留在矩阵里，后面的好路线压不过去。"
    },
    {
      "title": "β 很大",
      "detail": "几乎每步都走最近邻，信息素不起作用，算法退回确定性构造。"
    }
  ],
  "knobs": [
    {
      "name": "α 与 β",
      "hint": "路线问题上 β 常常大于 α，让距离先说话。"
    },
    {
      "name": "ρ",
      "hint": "0.1 到 0.3。越大忘得越快。"
    },
    {
      "name": "沉积谁",
      "hint": "全体蚂蚁，或只沉积本轮最短。只沉积精英时要有信息素下界。"
    }
  ],
  "python": [
    {
      "filename": "aco.py",
      "caption": "10 座城市的蚁群系统简化版。概率正比于信息素乘距离倒数的平方，全体蚂蚁按 1/长度 沉积。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ntau = np.ones((n, n))\neta = 1.0 / (D + 1e-9)\nnp.fill_diagonal(eta, 0.0)\nbest = 1e9\nrho, alpha, beta = 0.2, 1.0, 2.0\nfor _ in range(30):\n    tours = []\n    for start in range(n):\n        tour = [start]\n        left = set(range(n))\n        left.remove(start)\n        while left:\n            i = tour[-1]\n            weights = np.array([(tau[i, j] ** alpha) * (eta[i, j] ** beta) for j in left])\n            weights = weights / weights.sum()\n            j = int(rng.choice(list(left), p=weights))\n            tour.append(j)\n            left.remove(j)\n        tours.append(tour)\n        best = min(best, tour_len(tour))\n    tau *= 1 - rho\n    for tour in tours:\n        deposit = 1.0 / tour_len(tour)\n        for a, b in zip(tour, tour[1:] + tour[:1]):\n            tau[a, b] += deposit\n            tau[b, a] += deposit\n    tau = np.maximum(tau, 1e-6)\nprint(\"best\", round(best, 6))\n"
    }
  ],
  "related": [
    "grasp",
    "nearest-neighbor",
    "bees"
  ],
  "sources": [
    "Dorigo, M., Maniezzo, V., Colorni, A. Ant system: optimization by a colony of cooperating agents. IEEE Transactions on Systems, Man, and Cybernetics, Part B, 1996."
  ]
}
];
