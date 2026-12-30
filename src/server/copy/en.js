// Data only: no imports and no functions. Keys are cattle.register.<kind>.<field>[.<scenario>].
export const en = {
  'cattle.register.title.start': 'Start or continue birth registration',
  'cattle.register.hint.startOrContinue':
    'If you start a new registration, your previous draft will be deleted.',
  'cattle.register.hint.continueDraft': 'Date started: {date}',
  'cattle.register.title.errorPrefix': 'Error: {title}',
  'cattle.register.error.startOrContinue.required':
    'Select if you want to start a new registration or continue your draft registration',
  'cattle.register.heading.errorSummary': 'There is a problem',
  'cattle.register.title.calfDetails': 'Calf details',
  // The prototype's ear tag error, for an ear tag number that is not given
  'cattle.register.error.earTagNumber.required':
    'Enter the last 6 digits of the animal ear tag number you are registering',
  'cattle.register.error.earTagNumber.tooLong':
    'Animal ear tag number must be 15 characters or fewer',
  'cattle.register.error.earTagNumber.notAvailable':
    'Enter an ear tag number that is available on this holding',
  'cattle.register.error.dateOfBirth.required':
    'Enter the date the animal was born',
  'cattle.register.error.dateOfBirth.invalid':
    'Date of birth must be a real date, for example 01/05/2026',
  'cattle.register.error.dateOfBirth.future':
    'Date of birth must be today or in the past',
  'cattle.register.error.dateOfBirth.overDeadline':
    'Date of birth is over the 27-day deadline to report a calf birth. Check the date, or select Continue to register the birth anyway.',
  'cattle.register.error.sex.required':
    'Select if the animal is male or female',
  'cattle.register.error.breed.required':
    'Enter the animal breed or breed code',
  'cattle.register.error.breed.tooLong': 'Breed must be 50 characters or fewer',
  'cattle.register.error.breed.unknown':
    'Enter the animal breed or breed code into the text box and select the correct one from the suggested options',
  'cattle.register.label.earTagNumber': 'Animal ear tag number',
  'cattle.register.hint.earTagNumber':
    'Start typing the last 6 digits of the ear tag number and select from the list',
  'cattle.register.hint.surrogateDamEarTagNumber':
    'Start typing the last 6 digits of the ear tag number and select from the list',
  'cattle.register.label.dateOfBirth': 'Date of birth',
  'cattle.register.hint.dateOfBirth':
    'Select from the calendar or enter manually, for example 27/3/2026',
  'cattle.register.label.sex': 'Sex of the calf',
  'cattle.register.label.breed': 'Breed',
  'cattle.register.hint.breed':
    'Start typing the breed or breed code and select from the list, or enter it in full',
  'cattle.register.title.damDetails': 'Dam details',
  'cattle.register.error.damType.required':
    'Select if the calf was born via a genetic or surrogate dam',
  'cattle.register.heading.calfCaption':
    'Official animal ear tag number: {earTagNumber}',
  'cattle.register.title.geneticDam': 'Genetic dam details',
  'cattle.register.error.geneticDamEarTagNumber.required':
    'Enter the ear tag number of the genetic dam',
  'cattle.register.error.geneticDamEarTagNumber.tooLong':
    'Genetic dam ear tag number must be 15 characters or fewer',
  'cattle.register.error.geneticDamEarTagNumber.notOnHolding':
    'Enter the ear tag number of a dam on this holding',
  'cattle.register.error.geneticDamEarTagNumber.under15Months':
    'The genetic dam appears to be under 15-months old',
  'cattle.register.error.geneticDamEarTagNumber.over20Years':
    'The genetic dam appears to be over 20 years old',
  'cattle.register.error.geneticDamEarTagNumber.calvedIn240Days':
    'The dam appears to have given birth in the past 240 days.',
  'cattle.register.error.geneticDamEarTagNumber.twoCalvesIn240Days':
    'The dam appears to have given birth to two or more calves within the last 240 days.',
  'cattle.register.title.surrogateDam': 'Genetic and surrogate dam details',
  'cattle.register.error.surrogateDamEarTagNumber.required':
    'Enter the ear tag number of the surrogate dam',
  'cattle.register.error.surrogateDamEarTagNumber.tooLong':
    'Surrogate dam ear tag number must be 15 characters or fewer',
  'cattle.register.error.surrogateDamEarTagNumber.notOnHolding':
    'Enter the ear tag number of a dam on this holding',
  'cattle.register.error.surrogateDamEarTagNumber.under15Months':
    'The dam appears to be under 15-months old',
  'cattle.register.error.surrogateDamEarTagNumber.over20Years':
    'The surrogate dam appears to be over 20 years old',
  'cattle.register.error.surrogateDamEarTagNumber.calvedIn240Days':
    'The dam appears to have given birth in the past 240 days.',
  'cattle.register.error.surrogateDamEarTagNumber.twoCalvesIn240Days':
    'The dam appears to have already given birth to two or more calves within the last 240 days.',
  'cattle.register.error.surrogateDamEarTagNumber.sameAsGeneticDam':
    'The genetic dam and surrogate dam ear tag numbers cannot be the same',
  'cattle.register.label.geneticDamEarTagNumber':
    'Genetic dam ear tag number (optional)',
  'cattle.register.label.surrogateDamEarTagNumber':
    'Surrogate dam ear tag number',
  'cattle.register.title.sireDetails': 'Sire details',
  'cattle.register.error.sireEarTagNumber.tooLong':
    'Sire ear tag number must be 15 characters or fewer',
  'cattle.register.error.sireName.tooLong':
    'Sire name must be 200 characters or fewer',
  'cattle.register.label.sireEarTagNumber': 'Sire ear tag number (optional)',
  'cattle.register.label.sireName': 'Sire name (optional)',
  'cattle.register.title.checkCalfDetails': 'Check calf details',
  'cattle.register.title.tagList': 'Register new cattle births',
  'cattle.register.error.addAnother.required':
    'Select yes to add additional animals or no to continue',
  'cattle.register.error.addAnother.noCalves':
    'Add at least one animal before continuing',
  'cattle.register.error.addAnother.tooMany':
    'You can add up to {max} animals to one registration. Select no to continue',
  'cattle.register.error.calves.incomplete':
    'Complete all required animal details before continuing',
  'cattle.register.body.tagList':
    'Select the tag number from the list to update calf, dam and sire details. You can use the status indicator to check which animals are ready to send.',
  'cattle.register.body.noCalves': 'No calves have been added.',
  'cattle.register.label.addAnother': 'Add more animals',
  'cattle.register.hint.addAnother':
    'You can add calves from different dams or siblings from a multiple birth.',
  'cattle.register.title.cancel':
    'Are you sure you want to cancel this registration?',
  'cattle.register.title.submit': 'Now send your cattle birth registration',
  'cattle.register.body.submit':
    'By sending this cattle birth registration you are confirming that, to the best of your knowledge, the details you are providing are correct.',
  'cattle.register.title.confirmation':
    '{count, plural, one {{count} calf birth registered} other {{count} cattle births registered}}',
  'cattle.register.body.confirmationEmail':
    'You will receive a confirmation email.',
  'cattle.register.heading.whatHappensNext': 'What happens next',
  'cattle.register.body.whatHappensNext':
    'New registrations may take up to 24 hours to appear in your cattle on holding list. You will receive a notification if your registrations are successful or we need further information.'
}
