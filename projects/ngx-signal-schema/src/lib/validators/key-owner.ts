export function getFirstOwner<Key extends string | number>(
    firstOwnerByKey: Map<Key, number>,
    key: Key,
    owner: number
): number {
    const firstOwner = firstOwnerByKey.get(key);
    if (firstOwner === undefined) {
        firstOwnerByKey.set(key, owner);
        return owner;
    }
    return firstOwner;
}