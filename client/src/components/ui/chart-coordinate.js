const getCssVar = (name) => {
  const style = getComputedStyle(document.documentElement);
  return style.getPropertyValue(name).trim();
};

export const getChartTheme = () => ({
  primary: getCssVar('--color-primary') || '#c89f59',
  primaryDim: getCssVar('--color-primary-dim') || '#d2b48c',
  primaryContainer: getCssVar('--color-primary-container') || '#584324',
  primarySurface: `color-mix(in srgb, ${getCssVar('--color-primary') || '#c89f59'} 8%, transparent)`,
  surface: getCssVar('--color-surface') || '#0e0e0e',
  surfaceLow: getCssVar('--color-surface-container-low') || '#131313',
  surfaceRaised: `color-mix(in srgb, ${getCssVar('--color-surface-container-low') || '#131313'} 94%, transparent)`,
  surfaceHigh: getCssVar('--color-surface-container-highest') || '#252626',
  text: getCssVar('--color-on-surface') || '#e7e5e5',
  textMuted: getCssVar('--color-on-surface-variant') || '#acabab',
  axis: getCssVar('--color-outline') || '#757575',
  grid: `color-mix(in srgb, ${getCssVar('--color-outline') || '#757575'} 12%, transparent)`,
  gridStrong: `color-mix(in srgb, ${getCssVar('--color-outline') || '#757575'} 24%, transparent)`,
  cursor: `color-mix(in srgb, ${getCssVar('--color-primary') || '#c89f59'} 6%, transparent)`,
  neutral: getCssVar('--color-outline-variant') || '#474848',
  compare: '#545f74',
  success: '#4ade80',
  warning: '#fbbf24',
  orange: '#fb923c',
  danger: '#f87171',
  error: getCssVar('--color-error') || '#ee7d77',
  blue: '#60a5fa',
});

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
    fontSize: 10,
    fontWeight: 700,
  },
  tickLine: false,
}, props)

export const getChartYAxisProps = (props = {}) => mergeAxisProps({
  axisLine: false,
  tick: {
    fill: CHART_THEME.axis,
    fontSize: 10,
    fontWeight: 700,
  },
  tickLine: false,
}, props)

export const getChartTooltipProps = (props = {}) => {
  const { contentStyle, cursor, itemStyle, labelStyle, ...rest } = props

  return {
    cursor: cursor === false ? false : { fill: CHART_THEME.cursor, ...cursor },
    contentStyle: {
      backgroundColor: CHART_THEME.surfaceRaised,
      backdropFilter: 'blur(16px)',
      border: `1px solid ${CHART_THEME.gridStrong}`,
      borderRadius: 0,
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.28)',
      color: CHART_THEME.text,
      padding: '12px',
      ...contentStyle,
    },
    itemStyle: {
      color: CHART_THEME.primary,
      fontSize: '12px',
      fontWeight: 700,
      ...itemStyle,
    },
    labelStyle: {
      color: CHART_THEME.textMuted,
      fontSize: '10px',
      marginBottom: '8px',
      textTransform: 'uppercase',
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
      fontSize: '10px',
      fontWeight: 700,
      letterSpacing: '0.12em',
      paddingTop: '16px',
      textTransform: 'uppercase',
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
    fontSize: 9,
    fontWeight: 700,
  },
  ...props,
})

export const getChartPolarRadiusAxisProps = (props = {}) => ({
  axisLine: false,
  tick: {
    fill: CHART_THEME.neutral,
    fontSize: 8,
    fontWeight: 700,
  },
  tickLine: false,
  ...props,
})
