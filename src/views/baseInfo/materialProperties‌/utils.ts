// 递归排序表格数据（按sort字段升序）
export const sortTableData = (data: any[]): any[] => {
  return data
    .map((row) => {
      const newRow = { ...row }
      if (row.children && row.children.length) {
        newRow.children = sortTableData(row.children)
      }
      return newRow
    })
    .sort((a, b) => {
      // 将sort字段转换为数字进行比较
      const sortA = a.sort !== undefined && a.sort !== null ? Number(a.sort) : Infinity
      const sortB = b.sort !== undefined && b.sort !== null ? Number(b.sort) : Infinity
      return sortA - sortB // 升序排列，没有sort的排在最后
    })
}

// 只处理sort列的排序
export const sortData = (data: any[], order: string) => {
  return data
    .map((row) => {
      const newRow = { ...row }
      if (row.children && row.children.length) {
        newRow.children = sortData(row.children, order)
      }
      return newRow
    })
    .sort((a, b) => {
      // 将sort字段转换为数字进行比较
      const sortA = a.sort !== undefined && a.sort !== null ? Number(a.sort) : Infinity
      const sortB = b.sort !== undefined && b.sort !== null ? Number(b.sort) : Infinity

      if (order === 'ascending') {
        return sortA - sortB // 升序
      } else {
        return sortB - sortA // 降序
      }
    })
}
