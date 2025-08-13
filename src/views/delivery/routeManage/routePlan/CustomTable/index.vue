<template>
  <RightToolbar
    storage-key="purchaseOrderColumnSetting"
    class="config-btn"
    :columns="columns"
    @update:columns="handleUpdateColumns"
  />
  <div class="table-container">
    <el-table-v2
      :data="tableData"
      :columns="renderedColumns"
      :row-key="getRowKey"
      border
      :height="400"
      :width="tableWidth"
      :selected-row-keys="selectedRowKeys"
      :class-name="'draggable-table'"
      :row-style="getRowStyle"
      @row-click="handleRowClick"
    />
  </div>
  <ChooseCar :chooseCarItem="chooseCarItem" ref="chooseCarRef" @select-stroe="handleSelectCar" />
</template>
<script lang="ts" setup>
import { h } from 'vue'
import RightToolbar from '@/components/RightToolbar/index.vue'
import ChooseCar from '../ChooseCar/index.vue'

import type { FunctionalComponent } from 'vue'
import type { CheckboxValueType } from 'element-plus'

const message = useMessage() // 消息弹窗
const props = defineProps({
  activeKey: {
    type: [String, Number],
    default: ''
  },
  data: {
    type: Array,
    default: () => []
  },
  type: {
    type: String,
    default: ''
  },
  lineOptions: {
    type: Array,
    default: () => []
  },
  isNoonDelivery: {
    type: Boolean,
    default: false
  },
  isPrintView: {
    type: Boolean,
    default: false
  }
})
const chooseCarRef = ref()
const tableData = ref(props.data || [])
watchEffect(() => {
  tableData.value = props.data || []
})
// const getDetail =
const getRowKey = (row) => {
  return row.id
}
// 原始列定义
const columns = computed(() => {
  const baseColumns = [
    {
      key: 'indexNum',
      label: '序号',
      formatter: (row, column, cellValue, index) => {
        return index + 1
      }
    },
    {
      key: 'storeCode',
      label: '门店编码'
    },
    {
      key: 'storeName',
      label: '店名'
    },
    {
      key: 'departSort',
      labelName: '发车序号',
      label: h('span', [
        h('span', { style: { color: '#f56c6c' } }, '*'),
        h('span', { style: { marginLeft: '4px' } }, '发车序号')
      ])
    },
    {
      key: 'logisticsVehicleInfo',
      label: '物流车信息'
    },
    {
      key: 'branchLine',
      labelName: '分拣线路',
      label: h('span', [
        h('span', { style: { color: '#f56c6c' } }, '*'),
        h('span', { style: { marginLeft: '4px' } }, '分拣线路')
      ])
    },
    {
      key: 'deliveryNo',
      labelName: '配送序号',
      label: h('span', [
        h('span', { style: { color: '#f56c6c' } }, '*'),
        h('span', { style: { marginLeft: '4px' } }, '配送序号')
      ])
    }
  ]

  // 只有打印视图才加“是否可打印标签”列
  if (props.isPrintView) {
    baseColumns.push({
      key: props.isNoonDelivery ? 'noonLabel' : 'earlyLabel',
      label: '是否可打印标签'
    })
  }

  baseColumns.push({
    key: 'operation',
    label: '操作',
    render: (h, params) => {
      const baseBtns = [
        h(
          ElButton,
          {
            type: 'primary',
            link: true,
            onClick: () => deleteRow(params)
          },
          '删除'
        )
      ]
      return h('div', [...baseBtns])
    }
  })

  return baseColumns
})
const selectedColumns = ref(columns.value)

const selectedRowKeys = ref<string[]>([])
// const selectedRows = ref([])
const toggleSelection = (row) => {
  const index = selectedRowKeys.value.indexOf(row.id)
  if (index > -1) {
    selectedRowKeys.value.splice(index, 1)
    selectedRows.value.splice(index, 1)
  } else {
    selectedRowKeys.value.push(row.id)
    selectedRows.value.push(row)
  }

  emit('select-route', selectedRows.value)
}

type SelectionCellProps = {
  value: boolean
  intermediate?: boolean
  onChange: (value: CheckboxValueType) => void
}

const SelectionCell: FunctionalComponent<SelectionCellProps> = ({
  value,
  intermediate = false,
  onChange
}) => {
  return h(ElCheckbox, {
    onChange,
    modelValue: value,
    indeterminate: intermediate
  })
}

const renderedColumns = computed(() => {
  const cols = [
    props.type !== 'detail' && {
      key: 'selection',
      title: '选择',
      width: 55,
      cellRenderer: ({ rowData }) => {
        return h(ElCheckbox, {
          modelValue: selectedRowKeys.value.includes(rowData.id),
          onChange: () => toggleSelection(rowData)
        })
      },
      headerCellRenderer: () => {
        const _data = unref(tableData)
        const onChange = (value: CheckboxValueType) => {
          if (value) {
            // 全选
            selectedRowKeys.value = _data.map((row) => row.id)
            selectedRows.value = [..._data]
          } else {
            // 取消全选
            selectedRowKeys.value = []
            selectedRows.value = []
          }
          emit('select-route', selectedRows.value)
        }
        const allSelected = _data.length > 0 && selectedRowKeys.value.length === _data.length
        const containsChecked = selectedRowKeys.value.length > 0

        return h(SelectionCell, {
          value: allSelected,
          intermediate: containsChecked && !allSelected,
          onChange
        })
      }
    },
    ...selectedColumns.value.map((col) => ({
      key: col.key,
      title: col.label,
      width: col.width || 200,
      align: 'center',
      cellRenderer: ({ rowData, rowIndex }) => {
        if (col.key === 'noonLabel' || col.key === 'earlyLabel') {
          return rowData[col.key] ? '是' : '否'
        }
        if (['departSort', 'deliveryNo'].includes(col.key)) {
          return h(ElInput, {
            modelValue: rowData[col.key],
            'onUpdate:modelValue': (value) => {
              // 创建新对象保证响应式更新
              const newRow = { ...rowData, [col.key]: value }
              tableData.value[rowIndex] = newRow
              emit('update-row', newRow)
            },
            disabled: props.type === 'detail' || props.type === 'print'
          })
        } else if (col.key === 'branchLine') {
          return h(
            ElSelect,
            {
              modelValue: rowData[col.key] ? String(rowData[col.key]) : '',
              'onUpdate:modelValue': (value) => {
                const newRow = { ...rowData, [col.key]: value }
                tableData.value[rowIndex] = newRow
                emit('update-row', newRow)
              },
              disabled: props.type === 'detail' || props.type === 'print',
              style: { width: '100%' }
            },
            [
              props.lineOptions?.map((option: any) =>
                h(ElOption, {
                  key: option.value,
                  label: option.value,
                  value: option.value
                })
              )
            ]
          )
        } else if (col.key === 'logisticsVehicleInfo') {
          return h(
            'div',
            {
              style: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
                color: getRowStyle({ rowIndex })
              },
              onClick: () => handleCarClick(rowData, rowIndex)
            },
            [
              rowData[col.key] ||
                `${props.type == 'detail' || props.type == 'print' ? '-' : '请选择'}`,
              props.type !== 'detail' &&
                props.type !== 'print' &&
                h(
                  'span',
                  {
                    style: {
                      marginLeft: '8px',
                      fontSize: '12px',
                      color: '#999',
                      visibility: rowData[col.key] ? 'visible' : 'hidden'
                    },
                    onClick: (e) => {
                      e.stopPropagation() // 阻止触发外层点击事件
                      const newRow = { ...rowData, [col.key]: null }
                      tableData.value[rowIndex] = newRow
                      emit('update-row', newRow)
                    }
                  },
                  '×'
                )
            ]
          )
          // return h(
          //   'span',
          //   {
          //     style: { cursor: 'pointer', color: getRowStyle({rowIndex}) },
          //     onClick: () => handleCarClick(rowData, rowIndex)
          //   },
          //   rowData[col.key] || '请选择'
          // )
        } else if (col.key === 'operation') {
          return h(
            ElButton,
            {
              type: 'primary',
              link: true,
              onClick: () => deleteRow({ ...rowData, $index: rowIndex })
            },
            '删除'
          )
        } else {
          return h('div', { style: { color: getRowStyle({ rowIndex }) } }, rowData[col.key])
        }
      }
    }))
  ]
  return cols
})

const rowColors = ref<string[]>([])

// 监听 tableData 变化并生成对应颜色
watchEffect(() => {
  const newData = tableData.value || []
  const colors: string[] = []
  let currentColor = '#333' // 初始颜色设为灰色

  for (let i = 0; i < newData.length; i++) {
    if (i === 0) {
      colors.push(currentColor)
    } else {
      const prevNum = newData[i - 1].departSort
      const currNum = newData[i].departSort
      if (currNum != prevNum) {
        const prevColor = colors[i - 1]
        // 如果 departSort 不同，切换颜色
        currentColor = prevColor === '#409EFF' ? '#333' : '#409EFF'
      } else {
        currentColor = colors[i - 1]
      }
      colors.push(currentColor)
    }
  }

  rowColors.value = colors
})

// 当props.type为detail时，去掉操作列
watchEffect(() => {
  if (props.type === 'detail' || props.type === 'print') {
    selectedColumns.value = selectedColumns.value.filter((col) => col.key !== 'operation')
  } else {
    selectedColumns.value = columns.value
  }
})
// 设置行样式
const getRowStyle = (row) => {
  const index = row.rowIndex
  // return `color_${rowColors.value[index]}`
  return rowColors.value[index]
  // return {
  //   color: rowColors.value[index]
  // }
}
const clearSelection = () => {
  tableRef.value?.clearSelection()
}
const deleteRow = async (item) => {
  const index = item.$index
  if (index === -1 || index >= tableData.value.length) return

  const newData = [...tableData.value]
  // 删除的二次确认
  await message.delConfirm(`确定删除当前数据？`)
  newData.splice(index, 1)
  tableData.value = newData
  tableRef.value?.clearSelection()
  emit('delete-row', newData, item)
}
// const getRowStyle = (() => {
//   // 缓存 departSort 对应的颜色组号
//   const groupMap = {}
//   let currentGroup = 0

//   return (row) => {
//     const departSort = row.row.departSort
//     // if (())
//     if (!(departSort in groupMap)) {
//       groupMap[departSort] = ++currentGroup
//     }

//     const group = groupMap[departSort]
//     console.log('group',group,groupMap);

//     return { color: group % 2 === 1 ? '#409EFF' : '#999999' }
//   }
// })()
const tableRef = ref()
const selectedRows = ref([]) // 选中的行
const emit = defineEmits(['select-route', 'select-car', 'delete-row', 'update-row'])
const chooseCarItemIndex = ref()
const chooseCarItem = ref()
const handleCarClick = (row, index) => {
  if (props.type === 'detail' || props.type === 'print') return
  chooseCarItemIndex.value = index
  chooseCarItem.value = row.logisticsVehicleInfo
  if (chooseCarRef.value) {
    chooseCarRef.value.openDialog()
  }
  // emit('select-car', row)
}
const handleInputChange = (row) => {
  emit('update-row', row)
}
const handleSelectCar = (row) => {
  const index = chooseCarItemIndex.value // chooseCarItem.value.findIndex(item => item.id === row.id)
  const newData = [...tableData.value]
  newData[index].carId = row.id
  newData[index].logisticsVehicleInfo = `${row.driver}/${row.plateNumber}`
  tableData.value = newData
}
const handleSelectionChange = (val) => {
  selectedRows.value = val.map((row, $index) => ({ ...row, $index }))
  console.log('selectedRows.value', selectedRows.value)

  emit('select-route', selectedRows.value)
}
const handleUpdateColumns = (newColumns) => {
  selectedColumns.value = newColumns.filter((col) => col.visible)
}
const getTableData = () => {
  return tableData.value
}
const tableWidth = ref(window.innerWidth - 300) // 留出边距

const resizeHandler = () => {
  tableWidth.value = window.innerWidth - 300
}

const checkAllSelection = () => {
  selectedRowKeys.value = tableData.value.map((row) => row.id)
  selectedRows.value = [...tableData.value]
}

const getSelectedRows = () => {
  return selectedRows.value
}

onMounted(() => {
  window.addEventListener('resize', resizeHandler)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeHandler)
})
defineExpose({ getTableData, clearSelection, checkAllSelection, getSelectedRows })
</script>
<style scoped>
.config-btn {
  position: absolute;
  top: 5px;
  right: 0;
}

.cursor-pointer {
  cursor: pointer;
}

.table-container {
  width: 100%;
  min-width: 600px;
  overflow-x: auto;
}

:deep(.el-table-v2__row.color_#999999) {
  color: #999;
}

:deep(.el-table-v2__row.color_#409EFF) {
  color: #409eff;
}
</style>
