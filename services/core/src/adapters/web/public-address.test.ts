import { describe, expect, it } from 'vitest';
import { isPublicAddress } from './public-address';

describe('isPublicAddress', () => {
  it('public internet addresses', () => {
    for (const a of ['8.8.8.8', '52.216.1.1', '208.80.154.240', '100.63.255.255', '100.128.0.1', '172.15.0.1', '172.32.0.1', '2620:0:861:ed1a::2:b', '2a04:4e42::644', '2001:4860:4860::8888'])
      expect(isPublicAddress(a), a).toBe(true);
  });

  it('never this machine, a private network, metadata, or an address that leads to one', () => {
    for (const a of [
      '127.0.0.1', '127.8.9.1', '0.0.0.0', '10.0.0.5', '172.16.0.1', '172.31.255.255', '192.168.1.1', '169.254.169.254', '100.64.0.1', '100.127.255.255',
      '192.0.2.1', '198.18.0.1', '224.0.0.1', '255.255.255.255',
      '::', '::1', '::ffff:127.0.0.1', '::ffff:10.0.0.1', '::ffff:8.8.8.8', '::7f00:1', '64:ff9b::7f00:1', '2002:7f00:1::', '2001:db8::1', '2001::1',
      'fc00::1', 'fd12:3456:789a::1', 'fe80::1', 'fec0::1', 'feff::1', '::ffff:0:7f00:1', 'ff02::1', '100::1',
    ])
      expect(isPublicAddress(a), a).toBe(false);
  });

  it('anything that is not a literal address is not public', () => {
    for (const a of ['', 'localhost', 'example.org', '1.2.3', '1.2.3.4.5', '[::1]', '0x7f.0.0.1', '8.8.8.8 ', '8.8.8.8/32']) expect(isPublicAddress(a), a).toBe(false);
  });
});
