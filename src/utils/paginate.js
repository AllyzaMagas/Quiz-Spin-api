function toOffset({ page, limit }) {
  const p = Math.max(Number(page) || 1, 1);
  const l = Math.max(Number(limit) || 10, 1);
  return { page: p, limit: l, offset: (p - 1) * l };
}

function envelope(rows, total, { page, limit }) {
  const p = Math.max(Number(page) || 1, 1);
  const l = Math.max(Number(limit) || 10, 1);
  return {
    data: rows,
    meta: {
      page: p,
      limit: l,
      total: Number(total) || 0,
      pages: Math.ceil(Number(total) / l) || 1,
    },
  };
}

module.exports = { toOffset, envelope };
