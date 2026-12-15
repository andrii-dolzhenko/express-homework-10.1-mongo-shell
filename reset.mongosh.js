// Safely reset the homework dataset before another run.

const studentDB = db.getSiblingDB('studentDB')
const assignments = studentDB.getCollection('assignments')

if (!studentDB.getCollectionNames().includes('assignments')) {
  print('Nothing to reset: assignments does not exist.')
} else {
  const expected = [
    { name: 'Alice Morgan', subject: 'JavaScript', score: 92 },
    { name: 'Andrew Miller', subject: 'JavaScript', score: 83 },
    { name: 'Emma Wilson', subject: 'Databases', score: 84 },
    { name: 'Sophia Davis', subject: 'Networks', score: 75 }
  ]

  const documents = assignments.find({}, { _id: 0 }).toArray()

  const matchesExpected = documents.length === expected.length &&
    expected.every(item => documents.some(document =>
      Object.keys(document).length === 3 &&
      document.name === item.name &&
      document.subject === item.subject &&
      document.score === item.score
    ))

  if (!matchesExpected) {
    throw new Error('Unexpected dataset. Reset aborted.')
  }

  print('Homework dataset verification: PASS')

  if (!assignments.drop()) {
    throw new Error('Collection reset failed.')
  }

  print('Homework collection reset: PASS')
}
