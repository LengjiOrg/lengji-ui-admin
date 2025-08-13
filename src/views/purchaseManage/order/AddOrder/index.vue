<template>
  <Dialog
    v-model="dialogTableVisible"
    :title="type === 'add' ? '新建采购订单' : '编辑采购订单'"
    width="96%"
  >
    <div class="title">
      <span class="title-line"></span>
      <span class="title-text">订单基本信息</span>
    </div>
    <el-form
      :rules="rules"
      :inline="true"
      ref="addFormRef"
      :model="addForm"
      class="demo-form-inline"
    >
      <el-form-item prop="orderDate" name="orderDate" required label="采购日期">
        <el-date-picker
          v-model="addForm.orderDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择"
        />
      </el-form-item>
      <el-form-item required prop="orderType" name="orderType" label="订单类型">
        <el-select v-model="addForm.orderType" @change="changeOrderType" placeholder="请选择">
          <el-option
            v-for="option in props.orderType"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item required prop="settlementType" name="settlementType" label="订单结算方式">
        <el-select v-model="addForm.settlementType" placeholder="请选择">
          <el-option
            v-for="option in props.settlementType"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item required prop="supplierCode" name="supplierCode" label="供应商名称">
        <el-select filterable v-model="addForm.supplierCode" placeholder="请选择" clearable>
          <el-option
            v-for="option in props.supplier"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item required prop="supplierCode" name="supplierCode" label="供应商编码">
        <el-input v-model="addForm.supplierCode" disabled />
      </el-form-item>
    </el-form>
    <div class="material-info">
      <div class="title">
        <span class="title-line"></span>
        <span class="title-text">采购物料信息</span>
      </div>

      <div class="custom-table">
        <div class="table-header">
          <!-- <div class="header-cell" style="width: 60px;">选择</div> -->
          <div
            class="header-cell"
            v-for="column in columns"
            :style="{ width: column.width || '100px' }"
            :key="column.prop"
          >
            <span v-show="column.required" class="required-star">*</span>{{ column.label }}</div
          >
        </div>
        <div class="table-body-box">
          <div v-for="(row, index) in materialRows" :key="index" class="table-body">
            <!-- <div class="body-cell" style="width: 60px;"><el-checkbox v-model="row.check" size="large" /></div> -->
            <div
              class="body-cell"
              :style="{ width: column.width || '100px' }"
              v-for="column in columns"
              :key="column.prop"
            >
              <el-input
                v-if="
                  column.type === 'input' || column.type === 'number' || column.type === 'textarea'
                "
                :type="column.type || 'text'"
                v-model="row[column.prop]"
                :placeholder="column.placeholder || `请输入`"
                rows="1"
              />
              <el-select
                filterable
                v-model="row[column.prop]"
                v-else-if="column.prop === 'originType'"
              >
                <el-option
                  v-for="item in originTypeOptions(row)"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
              <!-- 选择器 -->
              <el-select
                filterable
                v-else-if="column.prop === 'materialCode'"
                v-model="row[column.prop]"
                @change="changeMaterial(row, index, column.options)"
                :class="{ invalid: isOptionInvalid(column, row[column.prop]) && row[column.prop] }"
                :placeholder="column.placeholder || `请选择`"
                :filter-method="filterMaterialOption"
              >
                <el-option
                  v-for="option in filteredLocalOptions(column.options)"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                >
                  <span>{{ option.name }}</span>
                  <span>({{ option.code }})</span
                  >
                </el-option>
              </el-select>
              <el-select
                filterable
                v-else-if="column.type === 'select'"
                v-model="row[column.prop]"
                :placeholder="column.placeholder || `请选择`"
                @change="column.prop === 'brand' && changeBrand(row, index, column.options)"
              >
                <el-option
                  v-for="option in column.options"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>

              <span v-if="column.prop === 'materialName'">{{ findMaterialName(row['materialCode'])?.replace(/\s*\([^)]*\)$/, '') || '' }}</span>
              <span v-if="column.prop === 'manufacturerCode'">{{ row['manufacturerName'] || '' }}</span>
              <!-- 日期选择器 -->
              <el-date-picker
                v-else-if="column.type === 'date'"
                v-model="row[column.prop]"
                type="date"
                class="!w-140px"
                :placeholder="column.placeholder || `请选择`"
                value-format="YYYY-MM-DD"
              />
              <!-- 总金额（含税）= 计划数量 * 含税单价 -->
              <span
                class="text-box"
                v-if="column.prop === 'allNumTax' && row['quantity'] && row['taxPrice']"
                >{{ parseFloat(row['quantity'] * row['taxPrice']).toFixed(2) }}</span
              >
              <!-- 总金额（不含税）= 总金额（含税）/(1+税率) -->
              <span
                class="text-box"
                v-if="
                  column.prop === 'allNumNoTax' &&
                  row['quantity'] &&
                  row['taxPrice'] &&
                  row['taxRate']
                "
              >
                {{
                  parseFloat(
                    (row['quantity'] * row['taxPrice']) / (1 + Number(row['taxRate'] / 100))
                  ).toFixed(2)
                }}
              </span>
              <!-- 税金= 总金额（含税） - 总金额（不含税） -->
              <span
                class="text-box"
                v-if="
                  column.prop === 'taxNum' && row['quantity'] && row['taxPrice'] && row['taxRate']
                "
              >
                {{
                  parseFloat(
                    row['quantity'] * row['taxPrice'] -
                      (row['quantity'] * row['taxPrice']) / (1 + Number(row['taxRate'] / 100))
                  ).toFixed(2)
                }}
              </span>
              <span class="text-box" v-else-if="column.type === 'text'">{{
                row[column.prop]
              }}</span>
            </div>
            <div class="add-btns">
              <el-icon @click="addRow(index)"><CirclePlusFilled style="color: #409eff" /></el-icon>
              <el-icon v-show="materialRows?.length > 1" @click="deleteRows(index)"
                ><RemoveFilled style="color: #f56c6c"
              /></el-icon>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="btns">
      <el-button type="primary" @click="submit(addFormRef)">确定</el-button>
      <el-button @click="dialogTableVisible = false">取消</el-button>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { reactive } from 'vue'
import moment from 'moment'
import { CirclePlusFilled, RemoveFilled } from '@element-plus/icons-vue'
import { sortByField } from '@/utils/common'
import {
  queryMaterial,
  queryBrand,
  queryModel,
  querySpec,
  queryOrigin,
  createOrder,
  updateOrder,
  getOrderDetails,
  getRelation
} from '@/api/purchase'
import {
  getPieceUnitList, getUnitNameList,
} from '@/api/baseInfo/materialProperties'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { queryDictData } from '@/api/purchase'
import { add } from 'lodash-es'

const message = useMessage() // 消息弹窗

defineOptions({
  name: 'AddOrder'
})
// 接收props
const props = defineProps({
  visble: {
    type: Boolean,
    default: false
  },
  supplier: { type: Array },
  orderType: { type: Array },
  settlementType: { type: Array },
  id: { type: String, default: '' }
})
const originTypeOptions = computed(() => {
  return (row) => {
    const result = addForm.orderType == '1'
      ? allTypeList.value[row?.freshType]
      : allTypeList.value['3']

    return Array.isArray(result) ? result : []
  }
})
const localFilterText = ref()
// 自定义过滤方法，支持按 name 和 code 搜索
const filterMaterialOption = (val, options) => {
  localFilterText.value = val;
}
const filteredLocalOptions = (localOptions) => {
  if (!localFilterText.value) return localOptions
  const res = localOptions.filter(item => 
    item.name.includes(localFilterText.value) ||
    item.value.toString().includes(localFilterText.value))
  return res
}
// watch(localFilterText, (val) => {
//   filteredLocalOptions()
// })
// 判断当前值是否在 options 中存在
const isOptionInvalid = (column, value) => {
  if (!column.options || !Array.isArray(column.options)) return false
  return !column.options.some(option => option.value === value)
}
// 获取物料对应关系
const getRelations = async (code, brand?: string) => {
  try {
    const res = await getRelation({
      pageNo: 1,
      pageSize: 100,
      pageFlag: false,
      materialCode: code,
      brand,
    })
    return res
  } catch {
    return []
  }
}
// 通过物料编码找出对应的item
const findItemByCode = (code, options) => {
  return options.find(item => item.code === code)
}
// 切换物料
const changeMaterial = async (row, index, options) => {
  const { materialCode } = row
  const relative = await getRelations(materialCode)
  const item = findItemByCode(materialCode, options)
  
  const fill = relative?.list?.[0] || {};
  row.brand = fill.brand;
  row.model = fill.model;
  row.origin = fill.origin;
  row.spec = fill.spec;
  row.unitName = item.unitName;
  row.piecesUnitName = item.piecesUnitName;
  row.freshType = item?.freshType || ''
  row.originType = item?.originType || ''
  const newRows = [...materialRows.value]
  
  newRows[index] = row;
  materialRows.value = newRows
}
const changeBrand = async (row, index, options) => {
  const { materialCode, brand } = row
  const relative = await getRelations(materialCode, brand)
  const fill = relative?.list?.[0] || {};
  row.model = fill.model;
  row.origin = fill.origin;
  row.spec = fill.spec;
  // row.unitName = fill.unitName;
  // row.piecesUnitName = fill.piecesUnitName;
  const newRows = [...materialRows.value]
  console.log('row',row);
  
  newRows[index] = row;
  materialRows.value = newRows
}
const emit = defineEmits(['update:modelValue', 'refresh-list'])

const rules = reactive<FormRules>({
  orderDate: [
    {
      required: true,
      message: '请选择采购日期',
      trigger: 'change'
    }
  ],
  orderType: [
    {
      required: true,
      message: '请选择订单类型',
      trigger: 'change'
    }
  ],
  settlementType: [
    {
      type: 'date',
      required: true,
      message: '请选择订单结算方式',
      trigger: 'change'
    }
  ],
  supplierCode: [{ required: true, message: '请选择供应商', trigger: 'blur' }]
})
const addFormRef = ref<FormInstance>()
const type = ref(props?.id ? 'edit' : 'add')
const dialogTableVisible = ref(props.visble)
// watch(
//   () => props.visble,
//   (newVal) => {
//     dialogTableVisible.value = newVal
//   }
// )

watch(
  () => dialogTableVisible.value,
  (newVal) => {
    emit('update:visble', newVal)
  }
)
const detailInfo = ref({})
// 获取订单详情
const getOrderDetail = async () => {
  try {
    const res = await getOrderDetails({
      id: props.id
    })
    detailInfo.value = res
    Object.assign(addForm, {
      orderDate: res.orderDate,
      orderType: res.orderType,
      settlementType: res.settlementType,
      supplierCode: res.supplierCode
    })
    // 处理物料信息
    if (res.detailVOList && res.detailVOList.length > 0) {
      materialRows.value = res.detailVOList.map((item) => ({
        selected: false,
        materialCode: item.materialCode,
        // materialName: item.materialCode,
        freshType: item.freshType,
        originType: item.originType,
        quantity: item.quantity,
        unitName: item.unitName,
        piecesQty: item.piecesQty,
        piecesUnitName: item.piecesUnitName,
        arrivalDate: item.arrivalDate,
        brand: item.brand,
        model: item.model,
        spec: item.spec,
        origin: item.origin,
        taxPrice: item.taxPrice,
        allNumTax: item.allNumTax,
        taxRate: item.taxRate,
        allNumNoTax: item.allNumNoTax,
        taxNum: item.taxNum,
        remark: item.description,
        manufacturerName: item.manufacturerCode,
        // manufacturerCode: item.manufacturerName
      }))      
    }
    updateColumnsByOrderType(res.orderType)
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}

// 打开对话框
const openDialog = () => {
  dialogTableVisible.value = true;
  type.value = props.id ? 'edit' : 'add'
  // getMaterialList()
  getBrandList()
  getModelList()
  getSpecList()
  getOriginList()
  getFrozenList()
  // getList('purchase_pieces_unit_name', 'piecesUnitName')
  // getList('purchase_unit_name', 'unitName')
  nextTick(() => {
    if (props.id) {
      getMaterialList()
      getOrderDetail()
    } else {
      addFormRef.value?.resetFields()
      resetAddForm()
      changeOrderType();
      getMaterialList();
      materialRows.value = [
        {
          selected: false,
          materialCode: '',
          materialName: '',
          freshType: '',
          originType: '',
          quantity: '',
          unitName: '',
          piecesQty: '',
          piecesUnitName: '',
          arrivalDate: '',
          brand: '',
          model: '',
          spec: '',
          origin: '',
          taxPrice: '',
          allNumTax: '',
          taxRate: '',
          allNumNoTax: '',
          taxNum: '',
          remark: ''
        }
      ]
    } 
  })
};
// 暴露 openDialog 方法供外部调用
defineExpose({ openDialog });
// watch(
//   () => props.id,
//   (newVal) => {
//     type.value = newVal ? 'edit' : 'add'
//     if (newVal) {
//       getOrderDetail()
//     } else {
//       addFormRef.value?.resetFields()
//       resetAddForm()
//       materialRows.value = [
//         {
//           selected: false,
//           materialCode: '',
//           materialName: '',
//           freshType: '',
//           originType: '',
//           quantity: '',
//           unitName: 'Kg',
//           piecesQty: '',
//           piecesUnitName: '件',
//           arrivalDate: '',
//           brand: '',
//           model: '',
//           spec: '',
//           origin: '',
//           taxPrice: '',
//           allNumTax: '',
//           taxRate: '',
//           allNumNoTax: '',
//           taxNum: '',
//           remark: ''
//         }
//       ]
//     }
//   }
// )
const codeList = ref([])
const barndList = ref([])
const allColumns = ref([
  { label: '物料编码', prop: 'materialCode', type: 'select', required, width: '170px' },
  {
    label: '物料名称',
    prop: 'materialName',
    type: 'text',
    disable: true,
    required,
    
  },
  { label: '鲜/冻品', prop: 'freshType', type: 'select', required },
  { label: '类别', prop: 'originType', type: 'select', required },
  { label: '生产商名称', prop: 'manufacturerName', type: 'select', width: '150px', required, options: props.supplier },
  { label: '生产商编码', prop: 'manufacturerCode', type: 'text', required },
  { label: '品牌', prop: 'brand', type: 'select', required },
  { label: '型号', prop: 'model', type: 'select', required },
  { label: '规格', prop: 'spec', type: 'select', required },
  { label: '产地', prop: 'origin', type: 'select', required },
  { label: '计划数量', prop: 'quantity', type: 'number', required },
  // { label: '到货数量', prop: 'arrivalQuantity', type: 'number', required },
  { label: '数量单位', prop: 'unitName', type: 'text', required },
  { label: '计划件数', prop: 'piecesQty', type: 'input', required },
  { label: '件数单位', prop: 'piecesUnitName', type: 'text', required },
  { label: '计划到货日期', prop: 'arrivalDate', type: 'date', width: '150px', required },
  
  { label: '单价（含税）', prop: 'taxPrice', type: 'number', required },
  { label: '总金额（含税）', prop: 'allNumTax', type: 'text', required },
  { label: '税率（%）', prop: 'taxRate', type: 'number', required },
  { label: '总金额（不含税）', prop: 'allNumNoTax', type: 'text', required },
  { label: '税金', prop: 'taxNum', type: 'text', required },
  { label: '备注', prop: 'remark', type: 'textarea', width: '150px' }
])
const columns = ref(allColumns.value)
watch(() => props.supplier, () => {
  if (props.supplier) {
    // 赋值给生产商下拉列表
    columns.value?.forEach((item) => {
      if (item.prop === 'manufacturerName') {
        item.options = props.supplier
      }
      // 请求对应的类别接口
    })
  }
})
const initialAddForm = {
  orderDate: moment().format('YYYY-MM-DD'),
  orderType: '1',
  settlementType: '',
  supplierCode: ''
}
const addForm = reactive({ ...initialAddForm })
const resetAddForm = () => {
  for (const key in initialAddForm) {
    addForm[key] = initialAddForm[key]
  }
}
// 采购物料信息
const materialRows = ref([
  {
    selected: false,
    materialCode: '',
    materialName: '',
    freshType: '',
    originType: '',
    quantity: '',
    unitName: 'Kg',
    piecesQty: '',
    piecesUnitName: '件',
    arrivalDate: '',
    brand: '',
    model: '',
    spec: '',
    origin: '',
    taxPrice: '',
    allNumTax: '',
    taxRate: '',
    allNumNoTax: '',
    taxNum: '',
    remark: ''
  }
])
const allTypeList = ref({})
const resetMaterialFieldsByOrderType = () => {
  materialRows.value.forEach(row => {
    // 默认清空
    row.originType = ''
  })
}
// 根据订单类型更新列
const updateColumnsByOrderType = (orderType) => {
  let filteredColumns  
  if (orderType === '1') {
    filteredColumns = allColumns.value
  } else if (orderType === '2') {
    filteredColumns = allColumns.value.filter(col => col.prop !== 'freshType')
  } else {
    filteredColumns = allColumns.value.filter(col => !['freshType', 'originType'].includes(col.prop))
  }
  columns.value = filteredColumns
}
const changeOrderType = () => {
  const orderTypeName = addForm.orderType;
  updateColumnsByOrderType(orderTypeName)
  resetMaterialFieldsByOrderType()
}
// 监听订单类型变化
// watch(
//   () => addForm.orderType,
//   (newVal) => {
//     let orderTypeName = newVal
//     // 假设传入的是 code，这里可以做映射转换
//     // const typeMap = { '1': '主料采购', '2': '辅料采购', '3': '其他' }
//     // orderTypeName = typeMap[newVal] || '其他'

//     updateColumnsByOrderType(orderTypeName) // TODO
//   },
//   { immediate: true }
// )

// 获取鲜冻品对应的类别列表
const getTypeList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'purchase_origin_type',
      pageNo: 1,
      pageSize: 100
    })
    res.list = sortByField(res.list, 'sort')
    const groupedData = res.list.reduce((acc, item) => {
      const { remark } = item;
      if (!acc[remark]) {
        acc[remark] = [];
      }
      acc[remark].push({ ...item, remark, id: item.id });
      return acc;
    }, {});    
    allTypeList.value = groupedData// res.list
  } catch (error) {
    console.error('获取列表失败:', error)
  }
}
// 获取鲜冻品
const getFrozenList = async () => {
  try {
    const res = await queryDictData({
      dictType: 'purchase_fresh_type',
      pageNo: 1,
      pageSize: 100
    })
    res.list = sortByField(res.list, 'sort')
    // 遍历列表调用获取类型列表
    // res.list.forEach(async (item) => {
      await getTypeList()
    // })
    columns.value?.forEach((item) => {
      if (item.prop === 'freshType') {
        item.options = res.list
      }
      // 请求对应的类别接口
    })
  } catch (error) {
    console.error('获取鲜冻品列表失败:', error)
  }
}
const getList = async (type, typeName) => {
  try {
    const res = await queryDictData({
      dictType: type,
      pageNo: 1,
      pageSize: 100
    })
    res.list = sortByField(res.list, 'sort')
    columns.value?.forEach((item) => {
      if (item.prop === typeName) {
        item.options = res.list
      }
    })
  } catch (error) {
    console.error('获取列表失败:', error)
  }
}
// 获取物料列表
const getMaterialList = async () => {
  try {
    const res = await queryMaterial({
      pageNo: 1,
      pageSize: 100,
      pageFlag: false,
      procurementType: addForm.orderType
    })
    const supplierList = res.list.map((item) => {
      return {
        ...item,
        name: item.name,
        code: item.code,
        label: item.code,// `${item.name}(${item.code})`,
        value: item.code,
      }
    })
    columns.value?.forEach((item) => {
      if (item.prop === 'materialCode') {
        item.options = supplierList
      }
    })
    codeList.value = supplierList
  } catch (error) {
    console.error('获取物料列表失败:', error)
  }
}
// 监听addForm.orderType
watch(() => addForm.orderType, () => {
  if (addForm.orderType) {
    getMaterialList()
  }
})
// 获取品牌列表
const getBrandList = async () => {
  try {
    const res = await queryBrand({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.brand,
        value: item.brand
      }
    })
    columns.value?.forEach((item) => {
      if (item.prop === 'brand') {
        item.options = supplierList
      }
    })
    barndList.value = supplierList
  } catch (error) {
    console.error('获取物料列表失败:', error)
  }
}
// 获取型号列表
const getModelList = async () => {
  try {
    const res = await queryModel({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.model,
        value: item.model
      }
    })
    columns.value?.forEach((item) => {
      if (item.prop === 'model') {
        item.options = supplierList
      }
    })
    barndList.value = supplierList
  } catch (error) {
    console.error('获取型号列表失败:', error)
  }
}
// 获取规格列表
const getSpecList = async () => {
  try {
    const res = await querySpec({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.spec,
        value: item.spec
      }
    })
    columns.value?.forEach((item) => {
      if (item.prop === 'spec') {
        item.options = supplierList
      }
    })
    barndList.value = supplierList
  } catch (error) {
    console.error('获取型号列表失败:', error)
  }
}
// 获取产地列表
const getOriginList = async () => {
  try {
    const res = await queryOrigin({
      pageNo: 1,
      pageSize: 100
    })
    const supplierList = res.list.map((item) => {
      return {
        label: item.origin,
        value: item.origin
      }
    })
    columns.value?.forEach((item) => {
      if (item.prop === 'origin') {
        item.options = supplierList
      }
    })
    barndList.value = supplierList
  } catch (error) {
    console.error('获取产地列表失败:', error)
  }
}

// 添加新行
const addRow = (index) => {
  materialRows.value.splice(index + 1, 0, {
    selected: false,
    materialCode: '',
    materialName: '',
    freshType: '',
    originType: '',
    quantity: '',
    unitName: 'Kg',
    piecesQty: '',
    piecesUnitName: '件',
    arrivalDate: '',
    brand: '',
    model: '',
    spec: '',
    origin: '',
    taxPrice: '',
    allNumTax: '',
    taxRate: '',
    allNumNoTax: '',
    taxNum: '',
    remark: ''
  })
}
// 删除选中行
const deleteRows = (index) => {
  materialRows.value.splice(index, 1)
}
// 找物料编码对应的物料名称
const findMaterialName = (materialCode) => {
  const material = codeList.value.find((item) => item.value === materialCode)
  return material ? material.name : ''
}
const findManuName = (code) => {
  const material = props.supplier?.find((item) => item.value === code)
  return material ? material.label : ''
}
// 校验物料信息是否填写完整（仅校验 required 列）
const validateMaterialRows = () => {
  const valueArr = []
  for (const row of materialRows.value) {
    for (const column of columns.value) {
      if (column.prop === 'materialCode') {
        const name = findMaterialName(row['materialCode'])
        // const result = name.replace(/\s*\([^)]*\)$/, '') || ''        
        row['materialCodeName'] = name
        // 检验选择的物料和订单类型是否匹配
        const invalid = isOptionInvalid(column, row[column.prop])
        if (invalid) {
          ElMessage.error(`选择的物料和订单类型不匹配`)
          return false
        }
      }
      if (column.prop === 'manufacturerCode') {
        const name = findManuName(row['manufacturerName'])
        // const result = name.replace(/\s*\([^)]*\)$/, '') || ''        
        row['manufacturerCodeName'] = name
      }
      const exceptedProps = ['materialName', 'manufacturerCode', 'allNumTax', 'allNumNoTax', 'taxNum']
      if (column.required && !exceptedProps.includes(column.prop)) {
        const fieldValue = row[column.prop]
        if (!fieldValue && fieldValue !== 0) {
          // 允许 0
          ElMessage.error(`请填写【${column.label}】`)
          return false
        }
      }
    }
    const newParams = {
      materialCode: row.materialCode,
      materialName: row.materialCodeName,
      manufacturerCode: row.manufacturerName,
      // manufacturerName: row.manufacturerCodeName,
      arrivalDate: row.arrivalDate,
      quantity: row.quantity,
      unitName: row.unitName,
      piecesQty: row.piecesQty,
      piecesUnitName: row.piecesUnitName,
      brand: row.brand,
      spec: row.spec,
      model: row.model,
      origin: row.origin,
      freshType: addForm.orderType === '1' ? row.freshType : undefined,
      originType: (addForm.orderType === '1' || addForm.orderType === '2') ? row.originType : undefined,
      taxPrice: row.taxPrice,
      taxRate: row.taxRate,
      totalPriceIncludeTax: row.quantity * row.taxPrice,
      totalPriceExcludeTax: parseFloat(
        (row['quantity'] * row['taxPrice']) / (1 + Number(row['taxRate'] / 100))
      ).toFixed(2),
      tax: parseFloat(
        row['quantity'] * row['taxPrice'] -
          (row['quantity'] * row['taxPrice']) / (1 + Number(row['taxRate'] / 100))
      ).toFixed(2),
      description: row.remark
    }

    valueArr.push(newParams)
  }
  return valueArr // 所有必填字段已填写
}

const submit = async (formEl: FormInstance | undefined) => {
  // 如果订单状态为审核不通过，则弹框提示新建，而不是编辑
  const auditStatus = String(detailInfo.value?.auditStatus)
  if (auditStatus === '3') {
     await message.confirm(`因当前采购订单审批不通过，保存后将重新生成一条采购订单，需重新提交审核，是否确认保存?`)
  }
  await formEl.validate(async (valid, fields) => {
    // valid &&
    const materialRows = validateMaterialRows()
    if (valid && materialRows) {
      const formData = {
        ...addForm,
        purchaseDetailsBoList: materialRows
      }

      try {
        // 如果是编辑状态，添加 id
        let url = (props.id && auditStatus != '3') ? updateOrder : createOrder
        if (props.id && auditStatus != '3') {
          formData.id = props.id
        }

        const res = await url(formData)
        if (res) {
          ElMessage.success(`${props.id ? '编辑' : '新增'}成功`)
          dialogTableVisible.value = false
          emit('refresh-list')
        } else {
          ElMessage.error(`${props.id ? '编辑' : '新增'}失败`)
        }
      } catch (error) {
        console.log('error', error)
      }
    } else {
      console.log('error submit!', fields)
    }
  })
  // 提交逻辑
  // dialogTableVisible.value = false
}

// watch(
//   () => props.visble,
//   (newVal) => {
//     if (newVal) {
//       getMaterialList()
//       getBrandList()
//       getModelList()
//       getSpecList()
//       getOriginList()
//       getFrozenList()
//       getList('purchase_pieces_unit_name', 'piecesUnitName')
//       getList('purchase_unit_name', 'unitName')
//     }
//   }
// )
</script>
<style scoped lang="scss">
.demo-form-inline .el-input {
  --el-input-width: 220px;
}

.demo-form-inline .el-select {
  --el-select-width: 220px;
}

.title {
  display: flex;
  margin-bottom: 10px;
  font-size: 15px;
  font-weight: 600;
  align-items: center;
}

.title-line {
  display: inline-block;
  width: 4px;
  height: 15px;
  margin-right: 8px;
  background: var(--el-color-primary);
  border-radius: 4px;
}

.btns {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.custom-table {
  overflow-x: auto;

  .table-header,
  .table-body {
    display: flex;
    width: 100%;

    .header-cell,
    .body-cell {
      width: 100px;
      padding: 10px 2px;
      text-align: center;
      background-color: #f2f2f2;
      border-right: 1px solid #ddd;
      border-bottom: 1px solid #ddd;
      flex-shrink: 0;
    }
  }

  .table-body {
    .body-cell {
      display: flex;
      text-align: center;
      background: #fff;
      align-items: center;
      justify-content: center;
    }

    .text-box {
      word-break: break-all;
      white-space: pre-wrap;
    }
  }

  .table-body-box {
    height: 400px;
    // overflow-y: auto;
  }

  .add-btns {
    position: sticky;
    right: 0;
    display: flex;
    align-items: center;
    font-size: 20px;
    background: #fff;

    .el-icon {
      margin-left: 5px;
      cursor: pointer;
    }
  }

  .required-star {
    margin-right: 5px;
    color: var(--el-color-danger);
  }
}
.invalid :deep(.el-select__wrapper){
  border: 1px solid red;
}
</style>
