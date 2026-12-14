import { BlockList, isIP } from 'node:net';

/**
 * Which network addresses a fetch on a person's behalf may connect to: public internet addresses only. A picture's url
 * is the content head's choice (ADR-0024), so the guard is on where the name leads, not on the name: never this
 * machine, our private network, a cloud's metadata address, or an address that tunnels to one.
 */
const NOT_PUBLIC = new BlockList();
for (const [net, bits] of [
  ['0.0.0.0', 8], // "this network"
  ['10.0.0.0', 8], // private
  ['100.64.0.0', 10], // carrier-grade NAT (shared address space)
  ['127.0.0.0', 8], // loopback
  ['169.254.0.0', 16], // link-local, cloud metadata
  ['172.16.0.0', 12], // private
  ['192.0.0.0', 24], // protocol assignments
  ['192.0.2.0', 24], // documentation
  ['192.88.99.0', 24], // 6to4 relay
  ['192.168.0.0', 16], // private
  ['198.18.0.0', 15], // benchmarking
  ['198.51.100.0', 24], // documentation
  ['203.0.113.0', 24], // documentation
  ['224.0.0.0', 4], // multicast
  ['240.0.0.0', 4], // reserved, broadcast
] as const)
  NOT_PUBLIC.addSubnet(net, bits, 'ipv4');
for (const [net, bits] of [
  ['::', 96], // unspecified, loopback (::1), IPv4-compatible
  ['::ffff:0:0:0', 96], // IPv4-translated (SIIT): leads to an IPv4 address
  ['64:ff9b::', 96], // NAT64: leads to an IPv4 address
  ['64:ff9b:1::', 48], // local-use NAT64
  ['100::', 64], // discard
  ['2001::', 23], // protocol assignments (Teredo, benchmarking, ORCHID)
  ['2001:db8::', 32], // documentation
  ['2002::', 16], // 6to4: leads to an IPv4 address
  ['fc00::', 7], // unique local (Railway's private network)
  ['fe80::', 10], // link-local
  ['fec0::', 10], // site-local (deprecated, still private)
  ['ff00::', 8], // multicast
] as const)
  NOT_PUBLIC.addSubnet(net, bits, 'ipv6');
/**
 * An IPv4 address written as IPv6 (`::ffff:a.b.c.d`). Kept apart: a BlockList matches a plain IPv4 address against a
 * mapped rule too, so this rule in the list above would refuse every IPv4 address. No real name resolves to one.
 */
const MAPPED = new BlockList();
MAPPED.addSubnet('::ffff:0:0', 96, 'ipv6');

/** True for a literal IPv4 or IPv6 address on the public internet. Anything that is not an address is false. */
export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !NOT_PUBLIC.check(address, 'ipv4');
  if (family === 6) return !MAPPED.check(address, 'ipv6') && !NOT_PUBLIC.check(address, 'ipv6');
  return false;
}
