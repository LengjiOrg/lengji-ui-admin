<template>
  <div class="mx-auto">
    <!-- 头部导航栏 -->
    <div
      class="absolute top-0 left-0 right-0 h-50px bg-white border-bottom z-10 flex items-center px-20px"
    >
      <!-- 左侧标题 -->
      <div class="w-220px flex items-center overflow-hidden">
        <Icon
          icon="ep:arrow-left"
          class="cursor-pointer flex-shrink-0"
          @click="handleBack"
          v-if="!backDisable"
        />
        <span class="ml-10px text-16px truncate" :title="curTitle || '创建流程'">
          {{ curTitle || '创建流程' }}
        </span>
      </div>

      <!-- 步骤条 -->
      <div class="flex-1 flex items-center justify-center h-full">
        <div class="w-400px flex items-center justify-between h-full">
          <div
            v-for="(step, index) in steps"
            :key="index"
            class="flex items-center cursor-pointer mx-15px relative h-full"
            :class="[
              currentStep === index
                ? 'text-[#3473ff] border-[#3473ff] border-b-2 border-b-solid'
                : 'text-gray-500'
            ]"
            @click="handleStepClick(index, step)"
          >
            <div
              class="w-28px h-28px rounded-full flex items-center justify-center mr-8px border-2 border-solid text-15px"
              :class="[
                currentStep === index
                  ? 'bg-[#3473ff] text-white border-[#3473ff]'
                  : 'border-gray-300 bg-white text-gray-500'
              ]"
            >
              <template v-if="step.dataLoaded">
                {{ index + 1 }}
              </template>
              <el-icon v-else>
                <Loading />
              </el-icon>
            </div>
            <span class="text-16px font-bold whitespace-nowrap">{{ step.title }}</span>
          </div>
        </div>
      </div>

      <!-- 右侧按钮 -->
      <div class="w-200px flex items-center justify-end gap-2">
        <el-button type="primary" v-if="currentStep === 0" @click="updateIndividualProductFormData"
          >更新表单数据</el-button
        >
        <el-button type="primary" :disabled="backDisable" @click="handleSave"> 保 存 </el-button>
      </div>
    </div>

    <!-- 主体内容 -->
    <div class="mt-50px">
      <!-- 第一步：单品总量修正 -->
      <div v-if="currentStep === 0" class="mx-auto">
        <IndividualItemsQuantityAdjusted
          v-model="formData"
          :singleDayList="individualItemsDailySales"
          ref="basicInfoRef"
        />
      </div>

      <!-- 第二步：门店单品修正 -->
      <div v-if="currentStep === 1" class="mx-auto">
        <storeItemQuantityCorrection
          v-model="formData"
          :storeList="storeList"
          :productList="productList"
          :storeProductSalesList="storeProductSalesList"
          ref="storeItemQuantityCorrectionRef"
        />
      </div>
      <!-- 第三步：门店单品修正结果 -->
      <div v-if="currentStep === 2" class="mx-auto">
        <morningDistributionPlan
          v-model="formData"
          :storeList="storeList"
          :productList="productList"
          :morningDistributionPlanList="morningDistributionPlanList"
          ref="morningDistributionPlanRef"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useRoute, useRouter } from 'vue-router'
import { useMessage } from '@/hooks/web/useMessage'
import { useTagsViewStore } from '@/store/modules/tagsView'
import { ceil } from 'lodash-es'
import {
  ForecastDailyProductTotalApi,
  ForecastDailyProductTotalVO
} from '@/api/sf/forecastDailyProductTotal'
import { Loading } from '@element-plus/icons-vue'
import IndividualItemsQuantityAdjusted from './IndividualItemsQuantityAdjusted.vue'
import storeItemQuantityCorrection from './storeItemQuantityCorrection.vue'
import morningDistributionPlan from './morningDistributionPlan.vue'
import { useTagsView } from '@/hooks/web/useTagsView'
import {
  ForecastDailySalePlanApi,
  ForecastDailySalePlanProductDetailApi,
  ForecastDailySalePlanProductDetailVO,
  ForecastDailySalePlanProductShopDetailApi,
  ForecastDailySalePlanProductShopDetailVO,
  ForecastDailySalePlanProductShopMorningDetailApi,
  ForecastDailySalePlanProductShopMorningDetailVO,
  ForecastDailySalePlanProductUpdateVO,
  GetForecastDailySalePlanProductShopDetailPageParams
} from '@/api/sf/forecastDailySalePlan/index'
import { ProductInfoVO, queryProduct } from '@/api/base/goods'
import { queryStore, storeInfoVO } from '@/api/base/shop'
import { ElMessageBox } from 'element-plus'

const router = useRouter()
const { delView } = useTagsViewStore() // 视图操作
const tagsView = useTagsView()
const route = useRoute()
const message = useMessage()

// 组件引用
const basicInfoRef = ref()
const storeItemQuantityCorrectionRef = ref()
const morningDistributionPlanRef = ref()
/** 步骤校验函数 */
const validateBasic = async () => {
  await basicInfoRef.value?.validate()
}

const currentStep = ref(-1) // 步骤控制。-1 用于，一开始全部不展示等当前页面数据初始化完成

interface Step {
  title: string
  validator?: () => Promise<void>
  dataLoaded: boolean
  clickable?: boolean
}

const steps = reactive<Step[]>([
  { title: '单品总量修正', validator: validateBasic, dataLoaded: true, clickable: true },
  { title: '门店单品修正', dataLoaded: false, clickable: true },
  { title: '门店早配修正', dataLoaded: false, clickable: true }
])

// 获取query 参数
const curPlanId = Number(route.query.id)
let actionType = route.query.type as string
// 表单数据
const formData: any = ref({
  id: curPlanId,
  forecastDate: '',
  name: ''
})

const curTitle = ref('')

// 流程数据
const processData = ref<any>()

provide('processData', processData)
provide('modelData', formData)

const updateIndividualProductFormData = async () => {
  // 1. 缓存原始数据
  const cachedItems = individualItemsDailySales.value
  // 2. 获取新数据
  const dailySalesList = await fetchForecastData()

  // 3. 遍历缓存数据，匹配并更新 productForecastPlan
  const updatedItems = cachedItems.map((cachedItem) => {
    const newItem = dailySalesList.find((item) => item.itemCode === cachedItem.productCode)

    if (newItem && newItem.forecastDailyItemTotal !== cachedItem.productForecastPlan) {
      return {
        ...cachedItem,
        productForecastPlan: newItem.forecastDailyItemTotal
      }
    }

    return cachedItem
  })

  // 4. 更新响应式数据
  individualItemsDailySales.value = updatedItems
}

// 数据列表
const individualItemsDailySales = ref<ForecastDailySalePlanProductDetailVO[]>([])

const productList = ref<ProductInfoVO[]>([])
const storeList = ref<storeInfoVO[]>([])

const storeProductSalesList = ref<ForecastDailySalePlanProductShopDetailVO[]>([])

const morningDistributionPlanList = ref<ForecastDailySalePlanProductShopMorningDetailVO[]>([])
const fetchForecastData = async () => {
  const dailySales = await ForecastDailyProductTotalApi.getForecastDailyProductTotalPage({
    forecastDate: [formData.value.date, formData.value.date]
  })

  return dailySales.list as ForecastDailyProductTotalVO[]
}

const changedItemMapping = {}
const storeProductMappingfixedValue = {}
const morningDistributionPlanMappingfixedValue = {}
/** 初始化数据 */

const fetchAllProductShopDetails = () => {
  const pageSize = 2000
  const total = formData.value.productShopDetailCount
  const totalPages = ceil(total / pageSize)

  const requests: Promise<any>[] = []
  for (let pageNo = 1; pageNo <= totalPages; pageNo++) {
    requests.push(
      ForecastDailySalePlanProductShopDetailApi.getForecastDailySalePlanProductShopDetailPage({
        planId: formData.value.id,
        pageNo,
        pageSize
      })
    )
  }
  return requests
}

const fetchAllMorningDistributionPlans = () => {
  const pageSize = 2000 // 分页大小
  const total = formData.value.productShopMorningDisDetailCount // 总数据条数
  const totalPages = ceil(total / pageSize) // 计算总页数

  const requests: Promise<any>[] = [] // 存储所有分页请求
  for (let pageNo = 1; pageNo <= totalPages; pageNo++) {
    requests.push(
      ForecastDailySalePlanProductShopMorningDetailApi.getForecastDailySalePlanProductShopMorningDetailPage(
        {
          planId: formData.value.id, // 计划ID
          pageNo, // 当前页码
          pageSize // 分页大小
        }
      )
    )
  }

  return requests
}
const initData = async () => {
  const curData = await ForecastDailySalePlanApi.getForecastDailySalePlan({
    id: curPlanId
  })
  formData.value = curData

  if (!curData.shopItemHisDate1) {
    actionType = 'create'
  }
  curTitle.value = `${actionType == 'create' ? '创建' : '修改'}${curData.date}销售计划`

  if (['update', 'copy'].includes(actionType)) {
    // 情况二：修改场景/复制场景

    const dailySalePlanProduct =
      await ForecastDailySalePlanProductDetailApi.getForecastDailySalePlanProductDetailPage({
        planId: formData.value.id
      })

    individualItemsDailySales.value = dailySalePlanProduct.list

    // 特殊：复制场景
    if (actionType === 'copy') {
      delete formData.value.id
      formData.value.name += '副本'
      formData.value.key += '_copy'
      tagsView.setTitle('复制流程')
    }

    if (formData.value.productShopDetailCount > 0) {
      const allProductShopDetailsRequest = fetchAllProductShopDetails()
      Promise.all(allProductShopDetailsRequest).then((responses) => {
        const allData = responses.flatMap((res) => res.list)
        storeProductSalesList.value = allData
        // 保留原有处理逻辑
        allData.forEach((element) => {
          storeProductMappingfixedValue[element.shopCode + element.productCode] = {
            fixValue: element.fixValue,
            fixRatio: element.fixRatio
          }
        })
        steps[1].dataLoaded = true
      })
    }

    if (formData.value.productShopMorningDisDetailCount > 0) {
      const allMorningDistributionPlansRequest = fetchAllMorningDistributionPlans()
      Promise.all(allMorningDistributionPlansRequest).then((responses) => {
        const allData = responses.flatMap((res) => res.list)
        morningDistributionPlanList.value = allData
        allData.forEach((element) => {
          morningDistributionPlanMappingfixedValue[element.shopCode + element.productCode] = {
            fixValue: element.fixValue,
            fixRatio: element.fixRatio
          }
        })

        steps[2].dataLoaded = true
      })
    }
  }

  if (actionType == 'create') {
    // 获取明日商品预测列表
    const resData = await fetchForecastData()
    individualItemsDailySales.value =
      resData.map((item) => {
        return {
          planId: formData.value.id,
          productCode: item.itemCode,
          productName: item.itemName,
          productForecastPlan: item.forecastDailyItemTotal,
          fixRatio: item.fixRatio,
          fixValue: item.fixValue
        }
      }) || []
  }

  individualItemsDailySales.value.forEach((elemenet) => {
    changedItemMapping[elemenet.productCode] = {
      productForecastPlan: elemenet.productForecastPlan,
      fixRatio: elemenet.fixRatio,
      fixValue: elemenet.fixValue
    }
  })

  queryProduct({
    saleProportion: false,
    pageNo: 1,
    pageSize: 100
  }).then((productData) => {
    productList.value = productData.list
  })

  queryStore({
    calculateProportion: false,
    pageNo: 1,
    pageSize: 100
  }).then((storeData) => {
    storeList.value = storeData.list
  })

  // 最终，设置 currentStep 切换到第一步
  currentStep.value = 0
}

const backDisable = ref(false)
/** 单品总量修正保存操作 */
const handleSave1 = async (ChangedList, actionType) => {
  try {
    // 保存前校验所有步骤的数据
    await validateBasic()

    if (actionType == 'create') {
      await ForecastDailySalePlanProductDetailApi.updateForecastDailySalePlanProductDetail({
        planId: formData.value.id,
        list: individualItemsDailySales.value.map((item) => ({
          ...item,
          productConfirmPlan: item.productForecastPlan * item.fixRatio + item.fixValue
        }))
      } as ForecastDailySalePlanProductUpdateVO)

      const curData = await ForecastDailySalePlanApi.getForecastDailySalePlan({
        id: curPlanId
      })
      formData.value = curData

      if (!curData.shopItemHisDate1) {
        actionType = 'create'
      }
      curTitle.value = `${actionType == 'create' ? '创建' : '修改'}${curData.date}销售计划`
    } else if (actionType == 'update') {
      if (ChangedList.length) {
        await ForecastDailySalePlanProductDetailApi.updateForecastDailySalePlanProductDetail({
          planId: formData.value.id,
          list: ChangedList.map((item) => ({
            ...item,
            productConfirmPlan: item.productForecastPlan * item.fixRatio + item.fixValue
          }))
        } as ForecastDailySalePlanProductUpdateVO)
      } else {
        message.warning('没有修改数据')
        return false
      }
    }
    return true
  } catch (error: any) {
    message.warning(error.msg || '请完善所有步骤的必填信息')
    return null
  }
}
/** 门店单品修正保存操作 */
const handleSave2 = async (ChangedList) => {
  const childFormData = storeItemQuantityCorrectionRef.value?.formData

  try {
    await ForecastDailySalePlanProductShopDetailApi.updateForecastDailySalePlanProductShopDetail({
      planId: formData.value.id,
      hisSalesDateList: [
        childFormData.referenceDate1,
        childFormData.referenceDate2,
        childFormData.referenceDate3
      ],
      list: ChangedList
    })
    return true
  } catch (error: any) {
    message.warning(error.msg || '保存失败，请重试')
    return null
  }
}

const handleSave3 = async (ChangedList) => {
  const childFormData = morningDistributionPlanRef.value?.formData

  try {
    const response =
      await ForecastDailySalePlanProductShopMorningDetailApi.updateForecastDailySalePlanProductShopMorningDetail(
        {
          planId: formData.value.id,
          morningDisDateList: [
            childFormData.referenceDate1,
            childFormData.referenceDate2,
            childFormData.referenceDate3
          ],
          list: ChangedList
        }
      )
    return response
  } catch (error) {
    console.error('保存失败:', error)
    message.warning('保存失败，请重试')
    return null
  }
}

const handleSave = async () => {
  if (currentStep.value === 0) {
    const changedItems = individualItemsDailySales.value.filter((item) => {
      return (
        item.productForecastPlan != changedItemMapping[item.productCode].productForecastPlan ||
        item.fixRatio !== changedItemMapping[item.productCode]?.fixRatio ||
        item.fixValue !== changedItemMapping[item.productCode]?.fixValue
      )
    })

    backDisable.value = true
    steps[1].dataLoaded = false
    steps[2].dataLoaded = false
    steps[1].clickable = false
    const result = await handleSave1(changedItems, actionType)
    steps[1].clickable = true
    backDisable.value = false
    if (result) {
      individualItemsDailySales.value.forEach((element) => {
        changedItemMapping[element.productCode].productForecastPlan = element.productForecastPlan
        changedItemMapping[element.productCode].fixRatio = element.fixRatio
        changedItemMapping[element.productCode].fixValue = element.fixValue
      })

      if (formData.value.productShopDetailCount > 0) {
        const allProductShopDetailsRequest = fetchAllProductShopDetails()
        const responses = await Promise.all(allProductShopDetailsRequest)
        const allData = responses.flatMap((res) => res.list)
        storeProductSalesList.value = allData
        // 保留原有处理逻辑
        allData.forEach((element) => {
          if (storeProductMappingfixedValue[element.shopCode + element.productCode]) {
            storeProductMappingfixedValue[element.shopCode + element.productCode].fixRatio =
              element.fixRatio

            storeProductMappingfixedValue[element.shopCode + element.productCode].fixValue =
              element.fixValue
          } else {
            storeProductMappingfixedValue[element.shopCode + element.productCode] = {
              fixRatio: element.fixRatio,
              fixValue: element.fixValue
            }
          }
        })
        steps[1].dataLoaded = true
      }

      if (formData.value.productShopMorningDisDetailCount > 0) {
        const allMorningDistributionPlansRequest = fetchAllMorningDistributionPlans()
        const responses = await Promise.all(allMorningDistributionPlansRequest)
        const allData = responses.flatMap((res) => res.list)
        morningDistributionPlanList.value = allData
        allData.forEach((element) => {
          morningDistributionPlanMappingfixedValue[element.shopCode + element.productCode] = {
            fixValue: element.fixValue,
            fixRatio: element.fixRatio
          }
        })

        steps[2].dataLoaded = true
      }

      if (actionType == 'create') {
        actionType = 'update'
        curTitle.value = `${actionType == 'create' ? '创建' : '修改'}${formData.value.date}销售计划`
      }
    } else {
    }
  }

  if (currentStep.value === 1) {
    const childFormData = storeItemQuantityCorrectionRef.value?.formData
    const storeProductChangedList = storeProductSalesList.value.filter((element) => {
      return (
        element.fixValue !==
          storeProductMappingfixedValue?.[element.shopCode + element.productCode]?.fixValue ||
        element.fixRatio !==
          storeProductMappingfixedValue?.[element.shopCode + element.productCode]?.fixRatio
      )
    })

    if (
      childFormData.referenceDate1 != formData.value.shopItemHisDate1 ||
      childFormData.referenceDate2 != formData.value.shopItemHisDate2 ||
      childFormData.referenceDate3 != formData.value.shopItemHisDate3 ||
      storeProductChangedList.length
    ) {
      backDisable.value = true
      steps[2].dataLoaded = false
      steps[0].clickable = false
      const result = await handleSave2(storeProductChangedList)
      steps[0].clickable = true
      backDisable.value = false
      if (result) {
        storeProductChangedList.forEach((element) => {
          storeProductMappingfixedValue[element.shopCode + element.productCode].fixRatio =
            element.fixRatio
          storeProductMappingfixedValue[element.shopCode + element.productCode].fixValue =
            element.fixValue
        })

        if (formData.value.productShopMorningDisDetailCount > 0) {
          const allMorningDistributionPlansRequest = fetchAllMorningDistributionPlans()
          const responses = await Promise.all(allMorningDistributionPlansRequest)
          const allData = responses.flatMap((res) => res.list)
          morningDistributionPlanList.value = allData
          allData.forEach((element) => {
            morningDistributionPlanMappingfixedValue[element.shopCode + element.productCode] = {
              fixValue: element.fixValue,
              fixRatio: element.fixRatio
            }
          })

          steps[2].dataLoaded = true
        }
      } else {
        message.warning('保存失败')
      }
    } else {
    }
  }

  if (currentStep.value === 2) {
    const childFormData = morningDistributionPlanRef.value?.formData
    const morningDistributionPlanChangedList = morningDistributionPlanList.value.filter(
      (element) => {
        return (
          element.fixValue !==
            morningDistributionPlanMappingfixedValue?.[element.shopCode + element.productCode]
              ?.fixValue ||
          element.fixRatio !==
            morningDistributionPlanMappingfixedValue?.[element.shopCode + element.productCode]
              ?.fixRatio
        )
      }
    )

    if (
      childFormData.referenceDate1 != formData.value.shopItemMorningDisDate1 ||
      childFormData.referenceDate2 != formData.value.shopItemMorningDisDate2 ||
      childFormData.referenceDate3 != formData.value.shopItemMorningDisDate3 ||
      morningDistributionPlanChangedList.length
    ) {
      backDisable.value = true
      steps[0].clickable = false
      steps[1].clickable = false
      const result = await handleSave3(morningDistributionPlanChangedList)
      steps[0].clickable = true
      steps[1].clickable = true
      backDisable.value = false

      if (result) {
        morningDistributionPlanChangedList.forEach((element) => {
          morningDistributionPlanMappingfixedValue[
            element.shopCode + element.productCode
          ].fixRatio = element.fixRatio
          morningDistributionPlanMappingfixedValue[
            element.shopCode + element.productCode
          ].fixValue = element.fixValue
        })
      } else {
        message.warning('保存失败')
      }
    }
  }
}
/** 步骤切换处理 */
const handleStepClick = async (index: number, step: Step) => {
  if (currentStep.value == index) {
    return
  }

  if (currentStep.value == 0 && index != 0) {
    if (!step.clickable) {
      return
    }
    if (!step.dataLoaded) {
      return
    }

    const changedItems: ForecastDailySalePlanProductDetailVO[] =
      individualItemsDailySales.value.filter((item) => {
        return (
          item.productForecastPlan != changedItemMapping[item.productCode]?.productForecastPlan ||
          item.fixRatio !== changedItemMapping[item.productCode]?.fixRatio ||
          item.fixValue !== changedItemMapping[item.productCode]?.fixValue
        )
      })

    if (changedItems.length) {
      try {
        await ElMessageBox.confirm(
          '有修改的拆分商品预测值，修正系数，修正值， 请先保存！否则门店单品修正量是基于修改前的数据计算',
          '提示',
          {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )

        await handleSave()
      } catch {
        // 单品总量修正有数据修改未保存跳转后其他步骤回来后还原成数据修改前的状态

        individualItemsDailySales.value.forEach((element) => {
          if (element.productCode in changedItemMapping) {
            element.productForecastPlan =
              changedItemMapping[element.productCode]?.productForecastPlan
            element.fixRatio = changedItemMapping[element.productCode]?.fixRatio
            element.fixValue = changedItemMapping[element.productCode]?.fixValue
          }
        })

        currentStep.value = index
      }
    } else {
      currentStep.value = index
    }
  }

  if (currentStep.value == 1 && index != 1) {
    if (!step.clickable) {
      return
    }
    if (!step.dataLoaded) {
      return
    }

    const childFormData = storeItemQuantityCorrectionRef.value?.formData
    const storeProductChangedList = storeProductSalesList.value.filter((element) => {
      return (
        element.fixValue !==
          storeProductMappingfixedValue?.[element.shopCode + element.productCode]?.fixValue ||
        element.fixRatio !==
          storeProductMappingfixedValue?.[element.shopCode + element.productCode]?.fixRatio
      )
    })

    if (
      childFormData.referenceDate1 != formData.value.shopItemHisDate1 ||
      childFormData.referenceDate2 != formData.value.shopItemHisDate2 ||
      childFormData.referenceDate3 != formData.value.shopItemHisDate3 ||
      storeProductChangedList.length
    ) {
      try {
        await ElMessageBox.confirm('有尚未保存的门店商品修正值或修正系数，请保存。', '提示', {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        })

        await handleSave()
      } catch {
        // 取消提交切换回第一页需要把数据未修改前的值还原
        childFormData.referenceDate1 = formData.value.shopItemHisDate1
        childFormData.referenceDate2 = formData.value.shopItemHisDate2
        childFormData.referenceDate3 = formData.value.shopItemHisDate3

        storeProductSalesList.value.forEach((element) => {
          element.fixRatio =
            storeProductMappingfixedValue[element.shopCode + element.productCode].fixRatio

          element.fixValue =
            storeProductMappingfixedValue[element.shopCode + element.productCode].fixValue

          element.productShopConfirmPlan =
            element.productShopForecastPlan * element.fixRatio + element.fixValue
        })

        currentStep.value = index
      }
    } else {
      currentStep.value = index
    }
  }

  if (currentStep.value == 2 && index != 2) {
    const childFormData = morningDistributionPlanRef.value?.formData
    const morningDistributionPlanChangedList = morningDistributionPlanList.value.filter(
      (element) => {
        return (
          element.fixValue !==
            morningDistributionPlanMappingfixedValue?.[element.shopCode + element.productCode]
              ?.fixValue ||
          element.fixRatio !==
            morningDistributionPlanMappingfixedValue?.[element.shopCode + element.productCode]
              ?.fixRatio
        )
      }
    )

    if (
      childFormData.referenceDate1 != formData.value.shopItemMorningDisDate1 ||
      childFormData.referenceDate2 != formData.value.shopItemMorningDisDate2 ||
      childFormData.referenceDate3 != formData.value.shopItemMorningDisDate3 ||
      morningDistributionPlanChangedList.length
    ) {
      try {
        await ElMessageBox.confirm('有尚未保存的门店早配修正值或修正系数，请保存。', '提示', {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        })

        await handleSave()
      } catch {
        childFormData.referenceDate1 = formData.value.shopItemMorningDisDate1
        childFormData.referenceDate2 = formData.value.shopItemMorningDisDate2
        childFormData.referenceDate3 = formData.value.shopItemMorningDisDate3

        morningDistributionPlanList.value.forEach((element) => {
          element.fixValue =
            morningDistributionPlanMappingfixedValue[
              element.shopCode + element.productCode
            ].fixValue
          element.fixRatio =
            morningDistributionPlanMappingfixedValue[
              element.shopCode + element.productCode
            ].fixRatio

          element.morningConfirmPlan = element.morningPlan * element.fixRatio + element.fixValue
        })

        currentStep.value = index
      }
    } else {
      currentStep.value = index
    }
  }
}

/** 返回列表页 */
const handleBack = async () => {
  if (currentStep.value === 0) {
    const changedItems: ForecastDailySalePlanProductDetailVO[] =
      individualItemsDailySales.value.filter((item) => {
        return (
          item.productForecastPlan != changedItemMapping[item.productCode]?.productForecastPlan ||
          item.fixRatio !== changedItemMapping[item.productCode]?.fixRatio ||
          item.fixValue !== changedItemMapping[item.productCode]?.fixValue
        )
      })

    if (changedItems.length) {
      try {
        await ElMessageBox.confirm(
          '有尚未保存的拆分商品预测值，修正系数，修正值， 请先保存！',
          '提示',
          {
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )

        await handleSave()
      } catch {
        // 先删除当前页签
        delView(unref(router.currentRoute))
        // 跳转到列表页
        router.push({ name: 'ForecastDailySalePlan' })
      }
    } else {
      delView(unref(router.currentRoute))
      // 跳转到列表页
      router.push({ name: 'ForecastDailySalePlan' })
    }
  }

  if (currentStep.value === 1) {
    const childFormData = storeItemQuantityCorrectionRef.value?.formData
    const storeProductChangedList = storeProductSalesList.value.filter((element) => {
      return (
        element.fixValue !==
          storeProductMappingfixedValue?.[element.shopCode + element.productCode]?.fixValue ||
        element.fixRatio !==
          storeProductMappingfixedValue?.[element.shopCode + element.productCode]?.fixRatio
      )
    })

    if (
      childFormData.referenceDate1 != formData.value.shopItemHisDate1 ||
      childFormData.referenceDate2 != formData.value.shopItemHisDate2 ||
      childFormData.referenceDate3 != formData.value.shopItemHisDate3 ||
      storeProductChangedList.length
    ) {
      try {
        await ElMessageBox.confirm('有尚未保存的门店商品修正值或修正系数，请保存！', '提示', {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        })

        await handleSave()
      } catch {
        // 先删除当前页签
        delView(unref(router.currentRoute))
        // 跳转到列表页
        router.push({ name: 'ForecastDailySalePlan' })
      }
    } else {
      delView(unref(router.currentRoute))
      router.push({ name: 'ForecastDailySalePlan' })
    }
  }

  if (currentStep.value == 2) {
    const childFormData = morningDistributionPlanRef.value?.formData
    const morningDistributionPlanChangedList = morningDistributionPlanList.value.filter(
      (element) => {
        return (
          element.fixValue !==
            morningDistributionPlanMappingfixedValue?.[element.shopCode + element.productCode]
              ?.fixValue ||
          element.fixRatio !==
            morningDistributionPlanMappingfixedValue?.[element.shopCode + element.productCode]
              ?.fixRatio
        )
      }
    )

    if (
      childFormData.referenceDate1 != formData.value.shopItemMorningDisDate1 ||
      childFormData.referenceDate2 != formData.value.shopItemMorningDisDate2 ||
      childFormData.referenceDate3 != formData.value.shopItemMorningDisDate3 ||
      morningDistributionPlanChangedList.length
    ) {
      try {
        await ElMessageBox.confirm('有尚未保存的门店早配修正值或修正系数，请保存。', '提示', {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        })

        await handleSave()
      } catch {
        delView(unref(router.currentRoute))
        router.push({ name: 'ForecastDailySalePlan' })
      }
    } else {
      delView(unref(router.currentRoute))
      router.push({ name: 'ForecastDailySalePlan' })
    }
  }
}

/** 初始化 */
onMounted(async () => {
  await initData()
})

// 添加组件卸载前的清理代码
onBeforeUnmount(() => {
  // 清理所有的引用
  basicInfoRef.value = null
  storeItemQuantityCorrectionRef.value = null
})
</script>

<style lang="scss" scoped>
.border-bottom {
  border-bottom: 1px solid #dcdfe6;
}

.text-primary {
  color: #3473ff;
}

.bg-primary {
  background-color: #3473ff;
}

.border-primary {
  border-color: #3473ff;
}
</style>
