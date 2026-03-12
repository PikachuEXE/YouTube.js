import { WALK_STOP, walkAst, getUrlHelperClassName, looksLikeSignatureHelper } from './helpers.js';
export function sigMatcher(node) {
    if (node.type === 'VariableDeclarator' &&
        node.id.type === 'Identifier' &&
        node.init?.type === 'FunctionExpression' &&
        // sigFn(64, decodeURIComponent(sig))
        looksLikeSignatureHelper(node.init)) {
        return node;
    }
    return false;
}
export function nMatcher(node) {
    if (node.type === 'VariableDeclarator') {
        if (node.id.type === 'Identifier' &&
            node.init?.type === 'FunctionExpression' &&
            looksLikeSignatureHelper(node.init)) {
            const className = getUrlHelperClassName(node.init);
            if (className) {
                return {
                    type: 'Identifier',
                    name: className,
                    start: node.id.start,
                    end: node.id.end,
                    range: node.id.range
                };
            }
        }
        if (node.id.type === 'Identifier' &&
            node.init?.type === 'ArrayExpression' &&
            node.init.elements[0]?.type === 'Identifier') {
            return node.init.elements[0];
        }
        return false;
    }
    return false;
}
export function timestampMatcher(node) {
    if (node.type !== 'VariableDeclarator' || node.init?.type !== 'FunctionExpression') {
        return false;
    }
    const funcBody = node.init.body;
    if (!funcBody)
        return false;
    let foundObject = null;
    walkAst(funcBody, (innerNode) => {
        if (innerNode.type === 'ObjectExpression') {
            for (const prop of innerNode.properties) {
                if (prop.type === 'Property' && prop.key.type === 'Identifier' && prop.key.name === 'signatureTimestamp') {
                    foundObject = prop;
                    return WALK_STOP;
                }
            }
        }
    });
    return foundObject || false;
}
//# sourceMappingURL=matchers.js.map