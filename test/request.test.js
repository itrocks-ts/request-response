const assert = require('node:assert/strict')
const { it } = require('node:test')
const { Request } = require('../cjs/request')

function request(path, basePath = '')
{
	return new Request('GET', 'https', 'example.org', 0, path, {}, {}, {}, {}, undefined, basePath)
}

it('separates a mounted public URL from its application path', () => {
	for (const path of ['/movie', '/nested/site/movie']) {
		const mounted = request(path, '/nested/site')
		assert.equal(mounted.path, '/movie')
		assert.equal(mounted.url.href, 'https://example.org/nested/site/movie')
	}
	assert.equal(request('/nested/site', '/nested/site').path, '/')
	assert.equal(request('/nested/sitewide', '/nested/site').path, '/nested/sitewide')
	assert.equal(request('/movie').url.href, 'https://example.org/movie')
})

it('prefixes application URLs once, preserving query strings, fragments and external destinations', () => {
	const mounted = request('/', '/site')
	for (const path of ['/', '/movie?sort=title#results', '/sitewide']) {
		assert.equal(mounted.publicUrl(path), '/site' + path)
		assert.equal(mounted.publicUrl(mounted.publicUrl(path)), '/site' + path)
	}
	for (const path of ['/site', '/site?sort=title', '/site#results', '#results', '?sort=title',
		'./movie', '//external.example/path', 'https://external.example/path', 'mailto:user@example.org']) {
		assert.equal(mounted.publicUrl(path), path)
	}
})
