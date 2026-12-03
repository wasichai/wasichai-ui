import { render } from '@testing-library/react'
import { NodeChangeset } from '@xyflow/react'
import { describe, expect, it, vi } from 'vitest'
import { WorkflowCanvas } from './WorkflowCanvas'
import { starterDefinition } from './workflowGraph'

// jsdom measures every container as zero, so xyflow would draw nothing: keep the real
// changeset, swap the canvas for a double that records the handler it was handed
const { flow } = vi.hoisted(() => ({ flow: { onNodesChange: null as ((changes: unknown) => void) | null } }))

vi.mock('@xyflow/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@xyflow/react')>()),
  ReactFlow: (props: { onNodesChange: (changes: unknown) => void }) => {
    flow.onNodesChange = props.onNodesChange
    return null
  }
}))

const definition = starterDefinition({
  draft: 'Draft',
  review: 'Review',
  approved: 'Approved',
  rejected: 'Rejected',
  send: 'Send',
  approve: 'Approve',
  reject: 'Reject'
})

function canvas(onMove = vi.fn()) {
  render(
    <WorkflowCanvas
      definition={definition}
      positions={{}}
      selected={null}
      onSelectState={vi.fn()}
      onSelectTransition={vi.fn()}
      onMove={onMove}
      onConnect={vi.fn()}
    />
  )
  return onMove
}

describe('WorkflowCanvas', () => {
  it('reports only the final position of a drag', () => {
    const onMove = canvas()
    flow.onNodesChange?.(
      new NodeChangeset([
        { id: 'draft', type: 'position', position: { x: 5, y: 5 }, dragging: true },
        { id: 'draft', type: 'position', position: { x: 40, y: 80 }, dragging: false },
        { id: 'review', type: 'select', selected: true }
      ])
    )
    expect(onMove).toHaveBeenCalledTimes(1)
    expect(onMove).toHaveBeenCalledWith('draft', { x: 40, y: 80 })
  })
})
