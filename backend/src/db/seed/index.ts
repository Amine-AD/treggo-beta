import { seedCategories } from './categories'

// import { seedProducts } from './products'

async function main() {
  const args = process.argv.slice(2)

  if (args.length === 0 || args.includes('all')) {
    await seedCategories()
    // eslint-disable-next-line no-console
    console.info('✅ All seeds completed successfully!')
  } else {
    for (const arg of args) {
      if (arg === 'categories') {
        await seedCategories()
        // eslint-disable-next-line no-console
        console.info('✅ Categories seed completed successfully!')
      } else {
        console.error('Unknown seed target:', arg)
        process.exit(1)
      }
    }
  }
}

main().catch((err: unknown) => {
  if (err instanceof Error) {
    console.error(err.message)
  } else {
    console.error('Unknown error', err)
  }
  process.exit(1)
})
