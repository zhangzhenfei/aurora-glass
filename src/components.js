export const components = [
  {
    id: 'button',
    name: '按钮',
    group: '操作与输入',
    use: '用于触发明确的单步操作，主按钮每任务一个并用动作动词加对象命名。',
    avoid: '避免同一任务区并列多个主按钮或使用“确定”“提交”这类缺少动作对象的文案。',
    states: ['默认', '悬停', '聚焦', '按下', '加载', '禁用'],
    keyboard: '原生 button 用 Tab 聚焦，Enter 或 Space 触发，读屏播报名称、角色与禁用原因，加载时标记 aria-busy 并保持名称稳定。',
    example: `<div class="ag-glass ag-g2">
  <button type="button" class="ag-btn ag-primary">生成周报</button>
  <button type="button" class="ag-btn" disabled aria-describedby="publish-reason">发布周报</button>
  <p id="publish-reason">需完成内容审核后才能发布</p>
</div>`,
    vars: ['gradient-action', 'text-on-action', 'radius-md', 'motion-fast'],
  },
  {
    id: 'input',
    name: '输入框',
    group: '操作与输入',
    use: '用于收集任务名称、模型名称等单行短文本。',
    avoid: '不要用单行输入收集长提示词、多选结果或富文本。',
    states: ['默认', '悬停', '聚焦', '已填写', '错误', '禁用', '只读'],
    keyboard: 'Tab 聚焦，方向键与编辑键修改内容，读屏播报标签、当前值、必填和错误，错误说明需指向修复方法。',
    example: `<div>
  <label class="ag-label" for="task-name">任务名称</label>
  <input class="ag-field" id="task-name" name="taskName" type="text" required aria-invalid="true" aria-describedby="task-name-error">
  <p class="ag-error" id="task-name-error" role="alert">请输入任务名称后再生成</p>
</div>`,
    vars: ['bg-field', 'text-body', 'focus', 'radius-sm', 'danger'],
  },
  {
    id: 'textarea',
    name: '多行文本',
    group: '操作与输入',
    use: '用于录入提示词、任务目标和补充说明等多行文本。',
    avoid: '不要用多行文本代替结构化的参数选择或长列表。',
    states: ['默认', '聚焦', '已填写', '达到上限', '错误', '禁用'],
    keyboard: 'Tab 聚焦，Enter 换行，读屏播报标签、字数提示与错误修复方法，提交快捷键须在界面明示。',
    example: `<div>
  <label class="ag-label" for="prompt">提示词</label>
  <textarea class="ag-field" id="prompt" name="prompt" rows="4" maxlength="500" aria-describedby="prompt-hint">总结本周客户反馈并列出三项改进</textarea>
  <p class="ag-help" id="prompt-hint">最多 500 字，建议写明目标与输出格式</p>
</div>`,
    vars: ['bg-field', 'text-body', 'focus', 'radius-lg', 'text-secondary'],
  },
  {
    id: 'select',
    name: '选择框',
    group: '操作与输入',
    use: '用于从固定且较短的选项列表中选择一项。',
    avoid: '不要在选项很多或需要搜索筛选时继续使用原生下拉。',
    states: ['默认', '聚焦', '展开', '已选择', '错误', '禁用'],
    keyboard: 'Tab 聚焦，Space 或 Alt 加向下键展开，方向键移动选项，Enter 确认，读屏播报标签和当前选项。',
    example: `<div>
  <label class="ag-label" for="model">生成模型</label>
  <select class="ag-field" id="model" name="model" aria-describedby="model-hint">
    <option value="fast">快速模型</option>
    <option value="quality" selected>高质量模型</option>
  </select>
  <p class="ag-help" id="model-hint">高质量模型耗时更长</p>
</div>`,
    vars: ['bg-field', 'text-body', 'focus', 'radius-sm', 'text-secondary'],
  },
  {
    id: 'radio',
    name: '单选组',
    group: '操作与输入',
    use: '用于互斥且选项较少的单值选择。',
    avoid: '不要用多个独立复选框代替互斥单选。',
    states: ['默认', '选中', '聚焦', '禁用', '错误'],
    keyboard: 'Tab 进入单选组，方向键切换并选中，Space 选中当前项，读屏播报组名、选项名和选中态。',
    example: `<fieldset class="ag-field">
  <legend>输出语言</legend>
  <label><input type="radio" name="language" value="zh" checked> 中文</label>
  <label><input type="radio" name="language" value="en"> 英文</label>
</fieldset>`,
    vars: ['bg-field', 'action-blue', 'focus', 'radius-full'],
  },
  {
    id: 'checkbox',
    name: '复选框',
    group: '操作与输入',
    use: '用于可独立勾选的多项设置或确认。',
    avoid: '不要用复选框表示互斥选项或触发即时执行。',
    states: ['未选', '已选', '部分选中', '聚焦', '错误', '禁用'],
    keyboard: 'Tab 聚焦，Space 切换勾选，部分选中由 JS 设置 indeterminate，读屏播报标签、勾选态和说明。',
    example: `<div class="ag-field">
  <input id="notify" name="notify" type="checkbox" checked aria-describedby="notify-hint">
  <label for="notify">生成完成后通知我</label>
  <p id="notify-hint">通知将发送到当前工作区</p>
</div>`,
    vars: ['bg-field', 'action-blue', 'focus', 'radius-xs'],
  },
  {
    id: 'switch',
    name: '开关',
    group: '操作与输入',
    use: '用于立即生效的二元开关设置。',
    avoid: '不要用开关收集需要统一保存的多项表单值。',
    states: ['关', '开', '聚焦', '保存中', '禁用'],
    keyboard: 'Tab 聚焦，Space 切换开关，读屏按 switch 播报名称和开关状态，切换结果需有明确反馈。',
    example: `<div class="ag-field">
  <input id="auto-archive" name="autoArchive" type="checkbox" role="switch" aria-describedby="archive-hint">
  <label for="auto-archive">完成后自动归档</label>
  <p id="archive-hint">归档后可在历史任务中恢复</p>
</div>`,
    vars: ['bg-field', 'action-blue', 'focus', 'radius-full'],
  },
  {
    id: 'slider',
    name: '滑块',
    group: '操作与输入',
    use: '用于在连续区间内快速调节强度、比例等数值。',
    avoid: '不要用滑块设置需要精确录入的大范围数值。',
    states: ['默认', '聚焦', '拖动', '已调整', '禁用'],
    keyboard: 'Tab 聚焦，方向键微调，Home 与 End 到端点，PageUp 与 PageDown 大步调整，JS 同步 output 与 aria-valuetext。',
    example: `<div class="ag-field">
  <label class="ag-label" for="creativity">创意程度</label>
  <input id="creativity" name="creativity" type="range" min="0" max="100" step="10" value="40" aria-describedby="creativity-value">
  <output class="ag-value" id="creativity-value" for="creativity">40</output>
</div>`,
    vars: ['bg-field', 'action-blue', 'focus', 'space-8'],
  },
  {
    id: 'tabs',
    name: '标签页',
    group: '导航与展示',
    use: '用于在同一工作区切换互斥的内容视图。',
    avoid: '不要把选项卡用于顺序步骤或需要同时对照的内容。',
    states: ['默认', '选中', '悬停', '聚焦', '禁用'],
    keyboard: 'Tab 进入选项卡，左右方向键切换，Home 与 End 到首尾，Tab 进入面板，读屏播报名称、选中态和关联面板。',
    example: `<div class="ag-glass ag-g2">
  <div role="tablist" aria-label="任务视图">
    <button type="button" role="tab" id="tab-running" class="ag-btn" aria-selected="true" aria-controls="panel-running">进行中</button>
    <button type="button" role="tab" id="tab-done" class="ag-btn" aria-selected="false" aria-controls="panel-done" tabindex="-1">已完成</button>
  </div>
  <section id="panel-running" role="tabpanel" aria-labelledby="tab-running" tabindex="0">
    <p>当前有 2 个生成任务</p>
  </section>
  <section id="panel-done" role="tabpanel" aria-labelledby="tab-done" tabindex="0" hidden>
    <p>本周已完成 8 个任务</p>
  </section>
</div>`,
    vars: ['bg-ice', 'text-primary', 'action-blue', 'motion-base'],
  },
  {
    id: 'breadcrumb',
    name: '面包屑',
    group: '导航与展示',
    use: '用于展示层级路径并支持返回上级页面。',
    avoid: '不要把面包屑当作主导航或塞入当前页的下一步操作。',
    states: ['默认', '悬停', '聚焦', '当前页', '省略'],
    keyboard: '链接按 Tab 顺序聚焦，Enter 跳转，当前页不可聚焦，读屏通过 nav 标签和 aria-current 识别位置。',
    example: `<nav class="ag-glass ag-g1" aria-label="面包屑">
  <ol>
    <li><a href="/workspace">工作台</a></li>
    <li><a href="/workspace/tasks">任务</a></li>
    <li aria-current="page">生成周报</li>
  </ol>
</nav>`,
    vars: ['text-secondary', 'text-muted', 'focus', 'space-8'],
  },
  {
    id: 'pagination',
    name: '分页',
    group: '导航与展示',
    use: '用于在长列表或结果集中按页浏览。',
    avoid: '不要用分页替代筛选或把少量结果拆成多页。',
    states: ['默认', '当前页', '悬停', '聚焦', '禁用', '省略'],
    keyboard: 'Tab 聚焦可用页码与翻页按钮，Enter 或 Space 切换页面，读屏播报当前页和可用页码，禁用翻页需说明原因。',
    example: `<nav class="ag-glass ag-g2" aria-label="任务分页">
  <button type="button" class="ag-btn">上一页</button>
  <button type="button" class="ag-btn">1</button>
  <button type="button" class="ag-btn" aria-current="page">2</button>
  <button type="button" class="ag-btn">3</button>
  <button type="button" class="ag-btn">下一页</button>
</nav>`,
    vars: ['bg-ice', 'text-primary', 'focus', 'radius-md'],
  },
  {
    id: 'card',
    name: '卡片',
    group: '导航与展示',
    use: '用于聚合单个任务或对象的摘要与主要操作。',
    avoid: '不要在一张卡片里塞入多个主操作或堆叠无关信息。',
    states: ['默认', '悬停', '聚焦', '选中', '加载', '禁用'],
    keyboard: '卡片本身不进入 Tab 顺序，内部链接和按钮按 DOM 顺序聚焦，Enter 或 Space 激活，读屏以 article 和标题定位。',
    example: `<article class="ag-glass ag-g2" aria-labelledby="task-title">
  <span class="ag-tag">进行中</span>
  <h3 id="task-title">周报生成</h3>
  <p>已处理 12 份素材</p>
  <button type="button" class="ag-btn ag-primary">查看任务</button>
</article>`,
    vars: ['g2-fill', 'g2-blur', 'g2-border', 'g2-shadow'],
  },
  {
    id: 'tag',
    name: '标签',
    group: '导航与展示',
    use: '用于标记状态、类别或权限等短文本元信息。',
    avoid: '不要用标签承载长段说明或代替主要操作按钮。',
    states: ['默认', '可移除', '聚焦', '选中', '禁用'],
    keyboard: '静态标签不可聚焦，可移除标签改为 button 并提供含标签名的 aria-label，Enter 或 Space 移除。',
    example: `<div class="ag-glass ag-g2">
  <span class="ag-tag">已授权</span>
  <span class="ag-tag">数据分析</span>
</div>`,
    vars: ['brand-soft', 'text-secondary', 'radius-full', 'space-4'],
  },
  {
    id: 'table',
    name: '表格',
    group: '导航与展示',
    use: '用于对照多行多列的结构化任务数据。',
    avoid: '不要用 div 模拟表格或只靠颜色表达状态。',
    states: ['默认', '悬停', '选中', '排序', '加载', '空数据', '错误'],
    keyboard: '表头不可交互时按原生表格语义由读屏朗读行列，行内操作按 DOM 顺序聚焦并用 Enter 或 Space 触发。',
    example: `<div class="ag-glass ag-g2">
  <table>
    <caption>AI 任务用量</caption>
    <thead>
      <tr><th scope="col">任务</th><th scope="col">调用次数</th><th scope="col">状态</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">周报生成</th><td>18</td><td><span class="ag-tag">成功</span></td></tr>
      <tr><th scope="row">会议纪要</th><td>9</td><td><span class="ag-tag">排队中</span></td></tr>
    </tbody>
  </table>
</div>`,
    vars: ['bg-ice', 'text-body', 'line', 'space-16'],
  },
  {
    id: 'progress',
    name: '进度条',
    group: '导航与展示',
    use: '用于展示已有明确总量或阶段的任务完成度。',
    avoid: '不要在总量未知时伪造百分比或用进度条替代加载反馈。',
    states: ['进行中', '完成', '暂停', '不确定', '错误'],
    keyboard: '进度条通常不聚焦，读屏通过 label 和 progress 元素播报当前值与最大值，完成时在 aria-live 区域通知。',
    example: `<div class="ag-glass ag-g2">
  <label for="report-progress">报告生成进度</label>
  <progress id="report-progress" max="100" value="64">64%</progress>
  <span aria-hidden="true">64%</span>
</div>`,
    vars: ['bg-blue', 'action-blue', 'radius-full', 'motion-base'],
  },
  {
    id: 'alert',
    name: '提示条',
    group: '反馈与浮层',
    use: '用于在当前页面提示需要立即关注的错误、警告或结果。',
    avoid: '不要用静态提示承载短暂反馈或可延迟处理的普通信息。',
    states: ['信息', '成功', '警告', '错误', '已关闭'],
    keyboard: '出现时由 role=alert 主动播报，读屏读取标题和修复说明，若可关闭需提供带 aria-label 的按钮。',
    example: `<div class="ag-glass ag-g2" role="alert" aria-labelledby="parse-error-title">
  <h3 id="parse-error-title">素材解析失败</h3>
  <p>请移除损坏文件后重新上传</p>
</div>`,
    vars: ['bg-ice', 'info', 'text-primary', 'radius-lg'],
  },
  {
    id: 'toast',
    name: '轻提示',
    group: '反馈与浮层',
    use: '用于反馈操作成功或失败等短暂结果且不打断当前流程。',
    avoid: '不要用轻提示承载必须立即处理或需要长时间阅读的内容。',
    states: ['进入', '显示', '离开', '成功', '错误'],
    keyboard: '轻提示默认不抢焦点，读屏通过 role=status 或 role=alert 播报，含操作时提供可聚焦按钮，Esc 可关闭。',
    example: `<div class="ag-glass ag-g3" role="status">周报已生成，可在任务列表查看</div>`,
    vars: ['g3-fill', 'g3-blur', 'g3-shadow', 'motion-enter'],
  },
  {
    id: 'dialog',
    name: '对话框',
    group: '反馈与浮层',
    use: '用于需要集中注意并完成确认或编辑的模态任务。',
    avoid: '不要用对话框展示可并行浏览的普通内容或连续多层确认。',
    states: ['关闭', '打开', '处理中', '错误'],
    keyboard: '原生 dialog 用 showModal 打开，初始焦点落在取消按钮，Tab 在内部循环，Esc 关闭并归还焦点，读屏播报标题和说明。',
    example: `<button type="button" class="ag-btn ag-danger" onclick="document.getElementById('delete-dialog').showModal()">删除任务</button>
<dialog id="delete-dialog" class="ag-glass ag-g4" aria-labelledby="delete-title" aria-describedby="delete-desc">
  <h2 id="delete-title">删除任务</h2>
  <p id="delete-desc">删除后无法恢复，请确认不再需要该任务</p>
  <form method="dialog">
    <button type="submit" value="cancel" class="ag-btn" autofocus>取消</button>
    <button type="submit" value="confirm" class="ag-btn ag-danger">删除任务</button>
  </form>
</dialog>`,
    vars: ['g4-fill', 'g4-blur', 'g4-shadow', 'g4-radius'],
  },
  {
    id: 'tooltip',
    name: '工具提示',
    group: '反馈与浮层',
    use: '用于补充图标或控件的简短解释且不承载关键信息。',
    avoid: '不要在提示中放链接、按钮或必须阅读的长文本。',
    states: ['隐藏', '悬停显示', '聚焦显示', '已关闭'],
    keyboard: '触发元素可 Tab 聚焦，悬停或聚焦时由 JS 移除 hidden 显示，移出、失焦或按 Esc 后重新隐藏，读屏通过 aria-describedby 朗读。',
    example: `<div class="ag-glass ag-g1">
  <button type="button" class="ag-btn" aria-describedby="model-tip">模型说明</button>
  <span id="model-tip" role="tooltip" hidden>仅使用当前工作区已授权数据</span>
</div>`,
    vars: ['bg-ice', 'text-primary', 'radius-sm', 'shadow-2'],
  },
  {
    id: 'skeleton',
    name: '骨架屏',
    group: '反馈与浮层',
    use: '用于内容加载期间占位并保持布局稳定。',
    avoid: '不要在快速完成或加载失败的场景继续显示骨架屏。',
    states: ['加载中', '淡出', '完成', '错误'],
    keyboard: '骨架屏不进入 Tab 顺序，容器标记 aria-busy 与 role=status，占位图形设 aria-hidden，读屏只播报加载说明。',
    example: `<div class="ag-glass ag-g2">
  <p role="status">正在加载任务列表</p>
  <div aria-busy="true"><div class="ag-skeleton" aria-hidden="true"></div></div>
</div>`,
    vars: ['bg-ice', 'bg-blue', 'radius-md', 'motion-base'],
  },
]
