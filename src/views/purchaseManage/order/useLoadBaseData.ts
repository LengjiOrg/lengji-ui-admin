// @/hooks/useLoadBaseData.ts
import { ref } from 'vue'
import { queryBrand, queryModel, querySpec, queryOrigin } from '@/api/purchase/index'
export function useLoadBaseData() {
  const loading = ref(false)

  const loadOptions = (apiFn, fieldProp) => {
    return new Promise(async (resolve) => {
      try {
        const res = await apiFn({ pageNo: 1, pageSize: 100 })
        const list = res.list.map(item => ({
          label: item[fieldProp],
          value: item[fieldProp]
        }))
        resolve({ prop: fieldProp, options: list })
      } catch (error) {
        console.error(`获取【${fieldProp}】失败`, error)
        resolve({ prop: fieldProp, options: [] })
      }
    })
  }

  const loadAllBaseData = async () => {
    loading.value = true
    try {
      const results = await Promise.all([
        loadOptions(queryBrand, 'brand'),
        loadOptions(queryModel, 'model'),
        loadOptions(querySpec, 'spec'),
        loadOptions(queryOrigin, 'origin')
      ])

      const dataMap = {}
      results.forEach(({ prop, options }) => {
        dataMap[prop] = options
      })

      return dataMap
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    loadAllBaseData
  }
}