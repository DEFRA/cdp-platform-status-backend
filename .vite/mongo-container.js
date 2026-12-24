import { readFile } from 'node:fs/promises'
import { MongoDBContainer } from '@testcontainers/mongodb'

// Kept in a Dockerfile because Dependabot can bump an image there, but not in a JS string
async function mongoImageFromDockerfile() {
  const dockerfile = await readFile(
    new URL('./mongo/Dockerfile', import.meta.url),
    'utf8'
  )
  return dockerfile.match(/^FROM\s+(\S+)/m)[1]
}

export async function setup(project) {
  const mongo = await new MongoDBContainer(
    await mongoImageFromDockerfile()
  ).start()

  project.provide(
    'mongoUri',
    `${mongo.getConnectionString()}/?directConnection=true`
  )

  return async () => {
    await mongo.stop()
  }
}
