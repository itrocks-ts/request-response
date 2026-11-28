const assert = require('node:assert/strict')
const { it } = require('node:test')
const { Request } = require('../cjs/request')

function request(path, basePath = '')
{
	return new Request('GET', 'https', 'example.org', 0, path, {}, {}, {}, {}, undefined, basePath)
}

it('separates a mounted public URL from its application path', () => {
	const mounted = request('/movie', '/nested/site')
	assert.equal(mounted.path, '/movie')
	assert.equal(mounted.url.href, 'https://example.org/nested/site/movie')
	assert.equal(mounted.applicationPath('/nested/site/movie'), '/movie')
	assert.equal(mounted.applicationPath('/nested/site'), '/')
	assert.equal(request('/nested/sitewide', '/nested/site').path, '/nested/sitewide')
	assert.equal(request('/movie').url.href, 'https://example.org/movie')
	assert.equal(request('/ticket', '/ticket').url.href, 'https://example.org/ticket/ticket')
})

it('prefixes application URLs once, preserving query strings, fragments and external destinations', () => {
	const mounted = request('/', '/site')
	for (const path of ['/', '/movie?sort=title#results', '/site', '/site/item', '/site?sort=title', '/site#results',
		'/sitewide']) {
		assert.equal(mounted.publicUrl(path), '/site' + path)
	}
	for (const path of ['#results', '?sort=title',
		'./movie', '//external.example/path', 'https://external.example/path', 'mailto:user@example.org']) {
		assert.equal(mounted.publicUrl(path), path)
	}
})
