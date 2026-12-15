// Homework 10.1 - Mongo Shell
// LMS Homework 69.1

// Task 1.1 - Select the database
const studentDB = db.getSiblingDB('studentDB')

// Protect existing data from accidental modification.
if (studentDB.getCollectionNames().includes('assignments')) {
  throw new Error('The assignments collection already exists.')
}

print('\n--- 1.1 Database ---')
print(studentDB.getName())

// Task 1.2 - Create a collection
print('\n--- 1.2 Create collection ---')
printjson(studentDB.createCollection('assignments'))

const assignments = studentDB.getCollection('assignments')

// Task 1.3 - Insert five documents
print('\n--- 1.3 Insert documents ---')

const insertResult = assignments.insertMany([
  { name: 'Alice Morgan', subject: 'JavaScript', score: 92 },
  { name: 'Andrew Miller', subject: 'JavaScript', score: 78 },
  { name: 'Emma Wilson', subject: 'Databases', score: 84 },
  { name: 'Daniel Brown', subject: 'Databases', score: 68 },
  { name: 'Sophia Davis', subject: 'Networks', score: 75 }
])

printjson(insertResult)

assert.strictEqual(5, assignments.countDocuments())

printjson(assignments.find().toArray())

// Task 1.4 - Find students with scores above 80
print('\n--- 1.4 Scores above 80 ---')

const highScores = assignments.find({
  score: { $gt: 80 }
}).sort({ score: -1 }).toArray()

printjson(highScores)
assert.strictEqual(2, highScores.length)

// Task 1.5 - Increase a student's score by five
print('\n--- 1.5 Increase score ---')

const updateResult = assignments.updateOne(
  { name: 'Andrew Miller' },
  { $inc: { score: 5 } }
)

printjson(updateResult)

const updatedStudent = assignments.findOne({
  name: 'Andrew Miller'
})

printjson(updatedStudent)

assert.strictEqual(1, updateResult.modifiedCount)
assert.strictEqual(83, updatedStudent.score)

// Task 1.6 - Delete the student with the lowest score
print('\n--- 1.6 Delete lowest score ---')

const lowestStudent = assignments.find()
  .sort({ score: 1, _id: 1 })
  .limit(1)
  .toArray()[0]

printjson(lowestStudent)

assert.strictEqual('Daniel Brown', lowestStudent.name)

const deleteResult = assignments.deleteOne({
  _id: lowestStudent._id
})

printjson(deleteResult)

assert.strictEqual(1, deleteResult.deletedCount)
assert.strictEqual(4, assignments.countDocuments())

// Task 1.7 - Display names and scores only
print('\n--- 1.7 Projection ---')

const projectedStudents = assignments.find(
  {},
  { _id: 0, name: 1, score: 1 }
).sort({ name: 1 }).toArray()

printjson(projectedStudents)

assert.strictEqual(4, projectedStudents.length)

for (const student of projectedStudents) {
  assert.strictEqual(2, Object.keys(student).length)
  assert.strictEqual('string', typeof student.name)
  assert.strictEqual('number', typeof student.score)
}

print('\nTASK 1: ALL CHECKS PASSED')

// Task 2.1 - Calculate the average score by subject
print('\n--- 2.1 Average score by subject ---')

const averagePipeline = [
  {
    $group: {
      _id: '$subject',
      averageScore: { $avg: '$score' }
    }
  }
]

const formatPipeline = [
  {
    $project: {
      _id: 0,
      subject: '$_id',
      averageScore: { $round: ['$averageScore', 2] }
    }
  },
  {
    $sort: { averageScore: -1, subject: 1 }
  }
]

const averageScores = assignments.aggregate([
  ...averagePipeline,
  ...formatPipeline
]).toArray()

printjson(averageScores)

assert.strictEqual(averageScores.length, 3)
assert.strictEqual(averageScores[0].subject, 'JavaScript')
assert.strictEqual(averageScores[0].averageScore, 87.5)
assert.strictEqual(averageScores[1].subject, 'Databases')
assert.strictEqual(averageScores[1].averageScore, 84)
assert.strictEqual(averageScores[2].subject, 'Networks')
assert.strictEqual(averageScores[2].averageScore, 75)

// Task 2.2 - Filter subjects with an average above 75
print('\n--- 2.2 Average score above 75 ---')

const highAverageSubjects = assignments.aggregate([
  ...averagePipeline,
  {
    $match: {
      averageScore: { $gt: 75 }
    }
  },
  ...formatPipeline
]).toArray()

printjson(highAverageSubjects)

assert.strictEqual(highAverageSubjects.length, 2)
assert.strictEqual(highAverageSubjects[0].subject, 'JavaScript')
assert.strictEqual(highAverageSubjects[1].subject, 'Databases')

assert.ok(
  highAverageSubjects.every(item => item.averageScore > 75)
)

assert.strictEqual(assignments.countDocuments(), 4)

print('\nTASK 2: ALL CHECKS PASSED')

// Capture the baseline before creating the name index.
const nameFilter = { name: /^A/ }

const beforeIndex = assignments.find(nameFilter)
  .explain('executionStats')

// Task 3.1 - Create a unique index on name
print('\n--- 3.1 Unique name index ---')

const nameIndex = assignments.createIndex(
  { name: 1 },
  { unique: true, name: 'unique_student_name' }
)

print(nameIndex)

const indexes = assignments.getIndexes()
printjson(indexes)

const uniqueIndex = indexes.find(
  index => index.name === 'unique_student_name'
)

assert.ok(uniqueIndex)
assert.strictEqual(uniqueIndex.unique, true)
assert.strictEqual(uniqueIndex.key.name, 1)

// Task 3.2 - Find names starting with A
print('\n--- 3.2 Names starting with A ---')

const matchingStudents = assignments.find(
  nameFilter
).sort({ name: 1 }).toArray()

printjson(matchingStudents)

assert.strictEqual(matchingStudents.length, 2)
assert.strictEqual(matchingStudents[0].name, 'Alice Morgan')
assert.strictEqual(matchingStudents[1].name, 'Andrew Miller')

// Task 3.3 - Compare query execution plans
print('\n--- 3.3 Index execution plans ---')

const afterIndex = assignments.find(nameFilter)
  .explain('executionStats')

const hintedIndex = assignments.find(nameFilter)
  .hint('unique_student_name')
  .explain('executionStats')

function collectStages(plan, stages = new Set()) {
  if (!plan || typeof plan !== 'object') {
    return stages
  }

  if (plan.stage) {
    stages.add(plan.stage)
  }

  for (const value of Object.values(plan)) {
    if (value && typeof value === 'object') {
      collectStages(value, stages)
    }
  }

  return stages
}

function summarizePlan(label, explanation) {
  const stats = explanation.executionStats

  return {
    scenario: label,
    stages: [...collectStages(
      explanation.queryPlanner.winningPlan
    )],
    returned: stats.nReturned,
    documentsExamined: stats.totalDocsExamined,
    keysExamined: stats.totalKeysExamined,
    executionTimeMillis: stats.executionTimeMillis
  }
}

const baseline = summarizePlan(
  'Before index', beforeIndex
)

const automatic = summarizePlan(
  'After index', afterIndex
)

const hinted = summarizePlan(
  'Explicit index hint', hintedIndex
)

printjson([baseline, automatic, hinted])

assert.ok(baseline.stages.includes('COLLSCAN'))
assert.ok(hinted.stages.includes('IXSCAN'))

assert.strictEqual(baseline.returned, 2)
assert.strictEqual(automatic.returned, 2)
assert.strictEqual(hinted.returned, 2)

assert.ok(
  hinted.documentsExamined <= baseline.documentsExamined
)

printjson({
  automaticIndexUsed: automatic.stages.includes('IXSCAN'),
  hintedDocumentReductionPercent:
    (1 - hinted.documentsExamined /
      baseline.documentsExamined) * 100
})

// Additional check - Reject duplicate names
print('\n--- Unique constraint verification ---')

let duplicateRejected = false

try {
  assignments.insertOne({
    name: 'Alice Morgan',
    subject: 'Databases',
    score: 90
  })
} catch (error) {
  if (error.code !== 11000) {
    throw error
  }

  duplicateRejected = true
  print('Duplicate name rejected: E11000')
}

assert.strictEqual(duplicateRejected, true)
assert.strictEqual(assignments.countDocuments(), 4)

print('\nTASK 3: ALL CHECKS PASSED')
print('\nHOMEWORK 10.1: ALL REQUIREMENTS PASSED')
