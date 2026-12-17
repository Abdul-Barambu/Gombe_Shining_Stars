import Icon from '../../components/Icon'

export default function Pagination({ page, pages, onGo }) {
  return (
    <div className="pager">
      <button className="round" aria-label="Previous page" disabled={page === 1} onClick={() => onGo(page - 1)}><Icon name="prev" /></button>
      <span>Page {page} of {pages}</span>
      <button className="round" aria-label="Next page" disabled={page === pages} onClick={() => onGo(page + 1)}><Icon name="next" /></button>
    </div>
  )
}
