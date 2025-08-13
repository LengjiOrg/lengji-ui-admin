// 根据字段排序
export const sortByField = (arr, field) => {
  return arr.sort((a, b) => {
    const valA = a[field]
    const valB = b[field]

    if (typeof valA === 'number' && typeof valB === 'number') {
      return valA - valB
    }

    // 支持字符串排序
    return String(valA).localeCompare(String(valB))
  })
}