'use client'

import { useActionState } from 'react'
import { createConsumptionObservation, type ProductValidationActionState } from './actions'
import { BooleanField, Field, FormCard, NotesField, SelectField } from './flavor-version-form'
import type { FlavorVersionRecentRow } from './types'

const initialState: ProductValidationActionState = { status: 'idle' }

export function ConsumptionObservationForm({ flavorVersions }: { flavorVersions: FlavorVersionRecentRow[] }) {
  const [state, action, pending] = useActionState(createConsumptionObservation, initialState)
  return <FormCard title="Add consumption observation" action={action} pending={pending} state={state}>
    <Field name="tester_name" label="Tester name" />
    <SelectField name="flavor_version_id" label="Flavor version" options={flavorVersions.map((flavor) => ({ value: flavor.id, label: `${flavor.product_name} · ${flavor.version_name}` }))} />
    <BooleanField name="finished_pack" label="Finished pack" />
    <BooleanField name="shared_with_others" label="Shared with others" />
    <BooleanField name="asked_to_buy_again" label="Asked to buy again" />
    <NotesField name="reaction_notes" label="Reaction notes" />
  </FormCard>
}
