export const STATE_OPTIONS = [
  {
    label: '待盘点',
    value: '17',
    type: 'warning'
  },
  {
    label: '盘点中',
    value: '18',
    type: 'primary'
  },
  {
    label: '已盘点',
    value: '19',
    type: 'success'
  },
  {
    label: '已取消',
    value: '20',
    type: 'danger'
  }
]
export const AUTH_OPTIONS = [
  {
    label: '审批中',
    value: '1',
    type: 'primary'
  },
  {
    label: '不可审',
    value: '6',
    type: 'default'
  },
  {
    label: '审批通过',
    value: '2',
    type: 'success'
  },
  {
    label: '审批不通过',
    value: '3',
    type: 'danger'
  }
]
export const TYPE_STATE_MAP = {
  18: 'primary',
  17: 'warning',
  20: 'danger',
  19: 'success',
  1: 'primary',
  6: 'default',
  2: 'success',
  3: 'danger'
}
