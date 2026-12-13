const getCssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// Màu biểu đồ đọc từ token CSS (DESIGN.md mục 2) để tự đổi theo giao diện sáng/tối.
// Tên khoá giữ như cũ để các biểu đồ hiện có không phải sửa.
export const getChartTheme = () => {
  const brand = getCssVar('--brand');
  const border = getCssVar('--border-strong');
  return {
    primary: brand,
    primaryDim: getCssVar('--brand-hover'),
    primaryContainer: getCssVar('--brand-soft'),
    primarySurface: getCssVar('--brand-soft'),
    surface: getCssVar('--surface'),
    surfaceLow: getCssVar('--surface'),
    surfaceRaised: getCssVar('--surface'),
    surfaceHigh: getCssVar('--subtle'),
    text: getCssVar('--text'),
    textMuted: getCssVar('--text-secondary'),
    axis: getCssVar('--text-secondary'),
    grid: getCssVar('--border'),
    gridStrong: border,
    cursor: getCssVar('--subtle'),
    neutral: getCssVar('--text-tertiary'),
    compare: getCssVar('--text-tertiary'),
    success: getCssVar('--success'),
    warning: getCssVar('--warning'),
    orange: getCssVar('--warning'),
    danger: getCssVar('--danger'),
    error: getCssVar('--danger'),
    blue: getCssVar('--info'),
  };
};

export const CHART_THEME = new Proxy({}, {
  get(_, prop) {
    return getChartTheme()[prop];
  }
});

const resolveAxisLine = ({ defaultAxisLine, axisLine }) => {
  if (axisLine === undefined) return defaultAxisLine
  if (axisLine === false) return false
  return { ...(defaultAxisLine || {}), ...axisLine }
}

const mergeAxisProps = (defaults, props = {}) => {
  const { axisLine, tick, ...rest } = props

  return {
    ...defaults,
    ...rest,
    axisLine: resolveAxisLine({ defaultAxisLine: defaults.axisLine, axisLine }),
    tick: { ...defaults.tick, ...tick },
  }
}

export const getChartGridProps = (props = {}) => ({
  stroke: CHART_THEME.grid,
  strokeDasharray: '1 8',
  strokeWidth: 1,
  vertical: false,
  ...props,
})

export const getChartXAxisProps = (props = {}) => mergeAxisProps({
  axisLine: { stroke: CHART_THEME.gridStrong },
  minTickGap: 16,
  tick: {
    fill: CHART_THEME.axis,
    fontSize: 12,
    fontWeight: 400,
  },
  tickLine: false,
}, props)

export const getChartYAxisProps = (props = {}) => mergeAxisProps({
  axisLine: false,
  tick: {
    fill: CHART_THEME.axis,
    fontSize: 12,
    fontWeight: 400,
  },
  tickLine: false,
}, props)

export const getChartTooltipProps = (props = {}) => {
  const { contentStyle, cursor, itemStyle, labelStyle, ...rest } = props

  return {
    cursor: cursor === false ? false : { fill: CHART_THEME.cursor, ...cursor },
    contentStyle: {
      backgroundColor: CHART_THEME.surfaceRaised,
      border: `1px solid ${CHART_THEME.grid}`,
      borderRadius: 6,
      boxShadow: 'var(--elevation-overlay)',
      color: CHART_THEME.text,
      padding: '12px',
      ...contentStyle,
    },
    itemStyle: {
      color: CHART_THEME.text,
      fontSize: '14px',
      fontWeight: 500,
      ...itemStyle,
    },
    labelStyle: {
      color: CHART_THEME.textMuted,
      fontSize: '12px',
      marginBottom: '8px',
      ...labelStyle,
    },
    ...rest,
  }
}

export const getChartLegendProps = (props = {}) => {
  const { wrapperStyle, ...rest } = props

  return {
    wrapperStyle: {
      color: CHART_THEME.textMuted,
      fontSize: '12px',
      paddingTop: '16px',
      ...wrapperStyle,
    },
    ...rest,
  }
}

export const getChartPolarGridProps = (props = {}) => ({
  gridType: 'polygon',
  radialLines: true,
  stroke: CHART_THEME.grid,
  ...props,
})

export const getChartPolarAngleAxisProps = (props = {}) => ({
  tick: {
    fill: CHART_THEME.axis,
    fontSize: 12,
    fontWeight: 400,
  },
  ...props,
})

export const getChartPolarRadiusAxisProps = (props = {}) => ({
  axisLine: false,
  tick: {
    fill: CHART_THEME.neutral,
    fontSize: 12,
    fontWeight: 400,
  },
  tickLine: false,
  ...props,
})
