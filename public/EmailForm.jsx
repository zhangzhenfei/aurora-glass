import React from 'react'
import './aurora-glass.css'

export default function EmailForm({ palette = 'forest-dark' }) {
  return (
    <section className="ag-canvas" data-ag-palette={palette} style={{ padding: 'var(--ag-space-24)' }}>
      <form className="ag-glass ag-g2 ag-form-row" style={{ padding: 'var(--ag-space-16)' }}>
        <label className="ag-label">工作邮箱
          <input className="ag-field" type="email" name="email" />
        </label>
        <button className="ag-btn ag-primary" type="reset">重置</button>
      </form>
    </section>
  )
}